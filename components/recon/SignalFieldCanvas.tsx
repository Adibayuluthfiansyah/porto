"use client";

import { useEffect, useRef } from "react";

/**
 * Restrained Interactive Glyph Field for Channel / Contact closing sections.
 * Renders a quiet structural dot/cross matrix that subtly illuminates Phosphor Amber
 * near the pointer or gentle wave, without competing with contact links.
 */
export default function SignalFieldCanvas({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let running = false;
    let inView = false;
    let px = -999;
    let py = -999;
    let sx = -999;
    let sy = -999;
    let cachedRect = canvas.getBoundingClientRect();

    const glyphs = [".", ":", "+", "·"];

    const resize = () => {
      cachedRect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(cachedRect.width * dpr));
      canvas.height = Math.max(1, Math.round(cachedRect.height * dpr));
    };
    resize();

    const onMove = (e: PointerEvent) => {
      if (!inView || cachedRect.width <= 0) return;
      const dpr = canvas.width / cachedRect.width;
      px = (e.clientX - cachedRect.left) * dpr;
      py = (e.clientY - cachedRect.top) * dpr;
    };
    const onLeave = () => {
      px = -999;
      py = -999;
    };

    let last = 0;
    const draw = (now: number) => {
      if (!inView || document.hidden) {
        running = false;
        return;
      }
      rafId = requestAnimationFrame(draw);
      if (now - last < 33) return;
      last = now;

      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      if (px > -500) {
        sx = sx < -500 ? px : sx + (px - sx) * 0.12;
        sy = sy < -500 ? py : sy + (py - sy) * 0.12;
      } else {
        sx = -999;
        sy = -999;
      }

      const gap = Math.max(28, Math.round(W / 34));
      ctx.font = `500 ${Math.max(10, Math.round(gap * 0.36))}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const t = now * 0.001;
      for (let y = gap * 0.5; y < H; y += gap) {
        for (let x = gap * 0.5; x < W; x += gap) {
          const wave = (Math.sin(x * 0.008 + t * 0.9) * Math.cos(y * 0.008 - t * 0.6) + 1) * 0.5;
          let prox = 0;
          let dx = 0;
          let dy = 0;
          if (sx > -500) {
            const rx = sx - x;
            const ry = sy - y;
            const dist = Math.sqrt(rx * rx + ry * ry);
            const radius = gap * 5.2;
            if (dist < radius) {
              prox = 1 - dist / radius;
              dx = (rx / Math.max(1, dist)) * prox * 5;
              dy = (ry / Math.max(1, dist)) * prox * 5;
            }
          }

          if (prox > 0.12) {
            ctx.fillStyle = `rgba(245, 166, 35, ${(0.18 + prox * 0.68).toFixed(2)})`;
            ctx.fillText(prox > 0.55 ? "+" : ":", x + dx, y + dy);
          } else {
            ctx.fillStyle = `rgba(126, 135, 148, ${(0.08 + wave * 0.12).toFixed(2)})`;
            const gIdx = Math.floor((x + y) / gap) % glyphs.length;
            ctx.fillText(glyphs[gIdx], x, y);
          }
        }
      }
    };

    const startLoop = () => {
      if (running || !inView || document.hidden) return;
      running = true;
      rafId = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        if (inView) {
          cachedRect = canvas.getBoundingClientRect();
          startLoop();
        } else if (running) {
          cancelAnimationFrame(rafId);
          running = false;
        }
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    window.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerleave", onLeave, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      running = false;
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
