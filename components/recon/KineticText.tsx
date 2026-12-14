"use client";

import { useEffect, useRef } from "react";

/**
 * Character-Level Pointer Repulsion Typography.
 * Preserves semantic HTML via sr-only text while giving individual visual glyphs
 * damped spring magnetic displacement and subtle Phosphor Amber proximity illumination
 * with zero layout shift (total width remains fixed).
 */
export default function KineticText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const charsRef = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(pointer: coarse)").matches
    ) {
      return;
    }

    let rafId = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let active = false;

    const states = text.split("").map(() => ({ x: 0, y: 0, glow: 0 }));

    const tick = () => {
      let moving = false;
      charsRef.current.forEach((el, idx) => {
        if (!el) return;
        const st = states[idx];
        let tx = 0;
        let ty = 0;
        let tGlow = 0;

        if (pointerX > -5000) {
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          const dx = cx - pointerX;
          const dy = cy - pointerY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const radius = 140;
          if (dist < radius) {
            const strength = (1 - dist / radius) * (1 - dist / radius);
            tx = (dx / Math.max(1, dist)) * strength * 10;
            ty = (dy / Math.max(1, dist)) * strength * 12;
            tGlow = strength;
          }
        }

        st.x += (tx - st.x) * 0.16;
        st.y += (ty - st.y) * 0.16;
        st.glow += (tGlow - st.glow) * 0.16;

        if (Math.abs(st.x) > 0.05 || Math.abs(st.y) > 0.05 || st.glow > 0.02) {
          moving = true;
          el.style.transform = `translate3d(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px, 0)`;
          el.style.color = st.glow > 0.25 ? "#F5A623" : "";
        } else if (el.style.transform) {
          el.style.transform = "";
          el.style.color = "";
        }
      });

      if (moving || pointerX > -5000) {
        rafId = requestAnimationFrame(tick);
      } else {
        active = false;
      }
    };

    const onMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (!active) {
        active = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [text]);

  return (
    <span ref={containerRef} className={`inline-block ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex">
        {text.split("").map((ch, i) => (
          <span
            key={i}
            ref={(el) => {
              charsRef.current[i] = el;
            }}
            className="inline-block will-change-transform transition-colors duration-150"
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </span>
    </span>
  );
}
