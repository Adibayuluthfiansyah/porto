"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const CIPHER = "01#/%@*+=-";

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

interface RedactedTextProps {
  children: string;
  /** Delay before auto-decrypting once visible in viewport (ms) */
  autoRevealDelay?: number;
  className?: string;
}

/**
 * Interactive Classified Dossier Redaction.
 * Renders a dark/crimson redacted bar that decrypts into real text on hover/focus
 * or smoothly after entering the viewport. Always preserves full semantic text for SR.
 */
export default function RedactedText({
  children,
  autoRevealDelay = 650,
  className = "",
}: RedactedTextProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
  const [revealed, setRevealed] = useState(false);
  const [progress, setProgress] = useState(0);

  const decrypt = () => {
    if (revealed || reduced) return;
    setRevealed(true);
    const start = performance.now();
    const dur = 420;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      setProgress(p);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  useEffect(() => {
    if (reduced || revealed) return;
    const el = spanRef.current;
    if (!el) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        io.disconnect();
        timer = setTimeout(() => {
          decrypt();
        }, autoRevealDelay);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, autoRevealDelay]);

  if (reduced || (revealed && progress >= 1)) {
    return (
      <span
        ref={spanRef}
        className={`border-b border-pink/55 bg-pink/[0.08] px-1 text-white-wash transition-colors duration-300 ${className}`}
      >
        {children}
      </span>
    );
  }

  const display = !revealed
    ? children.replace(/\S/g, "█")
    : children
        .split("")
        .map((ch, idx) => {
          if (ch === " ") return " ";
          const cut = Math.floor(progress * children.length);
          if (idx < cut) return ch;
          return CIPHER[(idx * 5 + Math.floor(progress * 20)) % CIPHER.length];
        })
        .join("");

  return (
    <span
      ref={spanRef}
      tabIndex={0}
      aria-label={children}
      onPointerEnter={decrypt}
      onFocus={decrypt}
      className={`cursor-pointer bg-pink/85 px-1 font-mono text-[0.92em] text-[#050606] transition-colors duration-200 hover:bg-pink ${className}`}
    >
      <span aria-hidden="true">{display}</span>
    </span>
  );
}
