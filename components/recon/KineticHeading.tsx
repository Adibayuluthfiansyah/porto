"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Scroll-Velocity & Direction-Aware Kinetic Display Heading.
 * Uses IntersectionObserver (zero getBoundingClientRect on scroll) + delta-time
 * damped GPU transform, sleeping immediately when settled.
 */
export default function KineticHeading({
  as = "h2",
  id,
  className = "",
  children,
}: {
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    let lastY = window.scrollY;
    let targetVel = 0;
    let smoothVel = 0;
    let active = false;
    let inView = false;
    let lastNow = performance.now();

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(el);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastNow) / 1000));
      lastNow = now;
      const damp = 1 - Math.exp(-10 * dt);
      const decay = Math.exp(-11 * dt);

      smoothVel += (targetVel - smoothVel) * damp;
      targetVel *= decay;

      const clamped = Math.max(-10, Math.min(10, smoothVel));
      // Restrained architectural vertical inertia (replaces generic skewX distortion)
      el.style.transform = `translate3d(0,${(clamped * 0.65).toFixed(2)}px,0)`;

      if (Math.abs(smoothVel) > 0.06 || Math.abs(targetVel) > 0.06) {
        rafId = requestAnimationFrame(tick);
      } else {
        el.style.transform = "translate3d(0,0,0)";
        active = false;
      }
    };

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;
      if (!inView) return;

      targetVel = Math.max(-18, Math.min(18, delta * 0.35));
      if (!active) {
        active = true;
        lastNow = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const Tag = as;
  return (
    <Tag id={id} ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </Tag>
  );
}
