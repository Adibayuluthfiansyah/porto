"use client";

import { useEffect, useRef } from "react";
import type { SculptureMode } from "./SpatialSculptureHero";

interface HeroKineticNameProps {
  text: string;
  mode: SculptureMode;
  className?: string;
  align?: "left" | "right";
}

/**
 * Sculpture-Synchronized Kinetic Typography Engine (Zero Layout Thrashing).
 * - Pre-caches glyph bounding centers on mount/resize/scroll so the rAF loop
 *   NEVER calls getBoundingClientRect() interleaved with style writes.
 * - Uses delta-time exponential damping for consistent smoothness across 60–144Hz.
 * - Sleeps rAF automatically when settled in sculpt mode and wakes on pointermove/mode change.
 */
export default function HeroKineticName({
  text,
  mode,
  className = "",
  align = "left",
}: HeroKineticNameProps) {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const charsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const modeRef = useRef<SculptureMode>(mode);
  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    modeRef.current = mode;
    wakeRef.current?.();
  }, [mode]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    let rafId = 0;
    let running = false;
    let pointerX = -9999;
    let pointerY = -9999;
    let inView = true;

    const count = text.length;
    const states = Array.from({ length: count }, () => ({
      x: 0,
      y: 0,
      rot: 0,
      glow: 0,
      isAmber: false,
      hasShadow: false,
      dirty: false,
    }));

    // Pre-cached viewport centers (updated ONLY on layout/resize/scroll, never inside rAF!)
    const centersX = new Float32Array(count);
    const centersY = new Float32Array(count);
    let cacheValid = false;

    const measureCenters = () => {
      const els = charsRef.current;
      for (let i = 0; i < count; i++) {
        const el = els[i];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        centersX[i] = r.left + r.width * 0.5;
        centersY[i] = r.top + r.height * 0.5;
      }
      cacheValid = true;
    };

    const start = performance.now();
    let lastNow = start;

    const startLoop = () => {
      if (running || !inView || document.hidden) return;
      running = true;
      lastNow = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    wakeRef.current = startLoop;

    const onMove = (e: PointerEvent) => {
      if (coarse) return;
      if (!cacheValid) measureCenters();
      pointerX = e.clientX;
      pointerY = e.clientY;
      startLoop();
    };

    const onLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
      startLoop();
    };

    const invalidateCache = () => {
      cacheValid = false;
    };

    const ro = new ResizeObserver(invalidateCache);
    ro.observe(host);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        if (inView) {
          cacheValid = false;
          if (modeRef.current !== "sculpt") startLoop();
        } else if (running) {
          cancelAnimationFrame(rafId);
          running = false;
        }
      },
      { threshold: 0.05 },
    );
    io.observe(host);

    const tick = (now: number) => {
      if (!inView || document.hidden) {
        running = false;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.004, (now - lastNow) / 1000));
      lastNow = now;
      const damp = 1 - Math.exp(-10.5 * dt);
      const t = (now - start) / 1000;
      const curMode = modeRef.current;
      const hasPointer = !coarse && pointerX > -5000 && cacheValid;

      let anyActive = curMode !== "sculpt";
      const els = charsRef.current;

      for (let idx = 0; idx < count; idx++) {
        const el = els[idx];
        if (!el) continue;
        const st = states[idx];
        let tx = 0;
        let ty = 0;
        let tRot = 0;
        let tGlow = 0;

        if (curMode === "deconstruct") {
          const offsetDir = idx % 2 === 0 ? -1 : 1;
          tx += offsetDir * 3.5;
          ty += Math.sin(t * 1.8 + idx * 0.65) * 4.5;
          tGlow = 0.32;
        } else if (curMode === "vortex") {
          const phase = t * 3.1 + idx * 0.52;
          ty += Math.sin(phase) * 9.5;
          tx += Math.cos(phase * 0.8) * 3.8;
          tRot += Math.sin(phase) * 4.2;
          tGlow = (Math.sin(phase) + 1) * 0.45;
        }

        if (hasPointer) {
          const dx = centersX[idx] - pointerX;
          const dy = centersY[idx] - pointerY;
          const distSq = dx * dx + dy * dy;
          const radius = 165;
          if (distSq < radius * radius) {
            const dist = Math.sqrt(distSq);
            const s = (1 - dist / radius) * (1 - dist / radius);
            const inv = 1 / Math.max(1, dist);
            tx += dx * inv * s * 11;
            ty += dy * inv * s * 13;
            tRot += dx * inv * s * 6;
            if (s * 1.1 > tGlow) tGlow = s * 1.1;
          }
        }

        st.x += (tx - st.x) * damp;
        st.y += (ty - st.y) * damp;
        st.rot += (tRot - st.rot) * damp;
        st.glow += (tGlow - st.glow) * damp;

        const moving =
          Math.abs(st.x) > 0.04 ||
          Math.abs(st.y) > 0.04 ||
          Math.abs(st.rot) > 0.04 ||
          st.glow > 0.02;

        if (moving) {
          anyActive = true;
          st.dirty = true;
          el.style.transform = `translate3d(${st.x.toFixed(2)}px,${st.y.toFixed(2)}px,0) rotate(${st.rot.toFixed(2)}deg)`;

          const wantAmber = st.glow > 0.34;
          if (wantAmber !== st.isAmber) {
            st.isAmber = wantAmber;
            el.style.color = wantAmber ? "#F5A623" : "";
          }

          const wantShadow = curMode === "deconstruct" || st.glow > 0.52;
          if (wantShadow !== st.hasShadow) {
            st.hasShadow = wantShadow;
            el.style.textShadow =
              curMode === "deconstruct"
                ? `${idx % 2 === 0 ? -6 : 6}px 3px 0 rgba(245,166,35,0.28)`
                : wantShadow
                  ? "0 0 16px rgba(245,166,35,0.3)"
                  : "";
          }
        } else if (st.dirty) {
          st.dirty = false;
          st.isAmber = false;
          st.hasShadow = false;
          el.style.transform = "";
          el.style.color = "";
          el.style.textShadow = "";
        }
      }

      if (anyActive) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave, { passive: true });
    window.addEventListener("scroll", invalidateCache, { passive: true });

    if (modeRef.current !== "sculpt") {
      startLoop();
    }

    return () => {
      cancelAnimationFrame(rafId);
      running = false;
      wakeRef.current = null;
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", invalidateCache);
    };
  }, [text]);

  return (
    <span
      ref={hostRef}
      className={`inline-block ${align === "right" ? "text-right" : "text-left"} ${className}`}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex">
        {text.split("").map((ch, i) => (
          <span
            key={i}
            ref={(el) => {
              charsRef.current[i] = el;
            }}
            style={{ animationDelay: `${i * 22}ms` }}
            className="recon-glyph-enter inline-block will-change-transform"
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </span>
    </span>
  );
}
