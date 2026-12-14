"use client";

import { useEffect, useRef, useState } from "react";

// 4x4 Ordered Bayer matrix normalized to [0..1)
const BAYER_4X4 = [
  0 / 16, 8 / 16, 2 / 16, 10 / 16,
  12 / 16, 4 / 16, 14 / 16, 6 / 16,
  3 / 16, 11 / 16, 1 / 16, 9 / 16,
  15 / 16, 7 / 16, 13 / 16, 5 / 16,
];

interface PhosphorDitherPortraitProps {
  className?: string;
  paused?: boolean;
  reducedMotion?: boolean;
  label?: string;
  interactive?: boolean;
}

/**
 * High-FPS Bayer-Dither Portrait.
 * Pre-renders the static silver-graphite dither engraving ONCE into an offscreen canvas,
 * then composites only the thin amber scanline band per frame (~98% less CPU than full-grid redraw).
 */
export default function PhosphorDitherPortrait({
  className = "",
  paused = false,
  reducedMotion = false,
  label = "Phosphor dithered portrait of Adibayu Luthfiansyah",
  interactive = true,
}: PhosphorDitherPortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let cancelled = false;
    let rafId = 0;
    let inView = true;
    let pointerY = 0.42;
    let smoothY = 0.42;

    const img = new Image();
    const edgeImg = new Image();
    img.src = "/recon/hero-graded.webp";
    edgeImg.src = "/recon/hero-edges.png";

    let loaded = 0;
    const onLoad = () => {
      loaded++;
      if (loaded < 2 || cancelled) return;
      init();
    };
    img.onload = onLoad;
    edgeImg.onload = onLoad;

    let cleanupEvents = () => {};

    function init() {
      if (!canvas || !ctx) return;
      const sampleW = 192;
      const sampleH = Math.round(sampleW * (img.naturalHeight / img.naturalWidth));

      const off = document.createElement("canvas");
      off.width = sampleW;
      off.height = sampleH;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;

      octx.drawImage(img, 0, 0, sampleW, sampleH);
      const colorPixels = octx.getImageData(0, 0, sampleW, sampleH).data;

      octx.clearRect(0, 0, sampleW, sampleH);
      octx.drawImage(edgeImg, 0, 0, sampleW, sampleH);
      const edgePixels = octx.getImageData(0, 0, sampleW, sampleH).data;

      // Pre-compute beam-eligible points grouped by row for O(beam) per-frame rendering
      const beamRows: number[][] = Array.from({ length: sampleH }, () => []);
      const baseCanvas = document.createElement("canvas");
      let baseW = 0;
      let baseH = 0;
      let ox = 0;
      let oy = 0;
      let scale = 1;
      let cell = 1.5;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let cachedRect = canvas.getBoundingClientRect();

      const rebuildBase = () => {
        cachedRect = canvas.getBoundingClientRect();
        const W = Math.max(1, Math.round(cachedRect.width * dpr));
        const H = Math.max(1, Math.round(cachedRect.height * dpr));
        if (W === baseW && H === baseH) return;

        baseW = W;
        baseH = H;
        canvas.width = W;
        canvas.height = H;
        baseCanvas.width = W;
        baseCanvas.height = H;

        const bctx = baseCanvas.getContext("2d", { alpha: true });
        if (!bctx) return;
        bctx.clearRect(0, 0, W, H);

        scale = Math.min(W / sampleW, H / sampleH);
        const drawW = sampleW * scale;
        const drawH = sampleH * scale;
        ox = (W - drawW) * 0.5;
        oy = (H - drawH) * 0.5;
        cell = Math.max(1.15, scale * 0.78);

        for (let y = 0; y < sampleH; y++) {
          beamRows[y].length = 0;
          const ny = y / sampleH;
          for (let x = 0; x < sampleW; x++) {
            const idx = (y * sampleW + x) * 4;
            const r = colorPixels[idx] / 255;
            const g = colorPixels[idx + 1] / 255;
            const b = colorPixels[idx + 2] / 255;
            const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            const edge = edgePixels[idx] / 255;

            const nx = x / sampleW;
            const edgeFade =
              Math.min(1, nx * 5.5) *
              Math.min(1, (1 - nx) * 5.5) *
              Math.min(1, ny * 6) *
              Math.min(1, (1 - ny) * 3.8);
            const fadedLuma = luma * edgeFade;

            if (edge > 0.2 || fadedLuma > 0.35) {
              beamRows[y].push(x);
            }

            if (fadedLuma < 0.065) continue;
            const threshold = BAYER_4X4[(y & 3) * 4 + (x & 3)];
            const boosted = Math.min(1, fadedLuma * 1.12 + edge * 0.14);
            if (boosted <= threshold * 0.9) continue;

            if (fadedLuma > 0.66) {
              bctx.fillStyle = "#E8ECF2";
            } else if (fadedLuma > 0.42) {
              bctx.fillStyle = "#9BA5B4";
            } else if (fadedLuma > 0.22) {
              bctx.fillStyle = "#5B6575";
            } else {
              bctx.fillStyle = "#2E3542";
            }
            bctx.fillRect(ox + x * scale, oy + y * scale, cell, cell);
          }
        }
      };

      const renderFrame = (scanNorm: number) => {
        if (baseW === 0 || baseH === 0) return;
        ctx.clearRect(0, 0, baseW, baseH);
        ctx.drawImage(baseCanvas, 0, 0);

        const yMin = Math.max(0, Math.floor((scanNorm - 0.032) * sampleH));
        const yMax = Math.min(sampleH - 1, Math.ceil((scanNorm + 0.032) * sampleH));
        const dot = cell * 1.12;
        ctx.fillStyle = "#F5A623";

        for (let y = yMin; y <= yMax; y++) {
          const row = beamRows[y];
          const py = oy + y * scale;
          for (let i = 0; i < row.length; i++) {
            ctx.fillRect(ox + row[i] * scale, py, dot, dot);
          }
        }
      };

      rebuildBase();
      setReady(true);

      if (reducedMotion || paused || !interactive) {
        renderFrame(0.36);
        return;
      }

      const onPointerMove = (e: PointerEvent) => {
        if (cachedRect.height > 0) {
          pointerY = Math.max(0.1, Math.min(0.88, (e.clientY - cachedRect.top) / cachedRect.height));
        }
      };

      const ro = new ResizeObserver(() => {
        rebuildBase();
        renderFrame(smoothY);
      });
      ro.observe(canvas);

      const io = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? false;
        },
        { threshold: 0.05 },
      );
      io.observe(canvas);
      canvas.addEventListener("pointermove", onPointerMove, { passive: true });

      let lastNow = performance.now();
      const tick = (now: number) => {
        if (cancelled) return;
        rafId = requestAnimationFrame(tick);
        if (!inView || document.hidden) {
          lastNow = now;
          return;
        }
        const dt = Math.min(0.05, Math.max(0.004, (now - lastNow) / 1000));
        lastNow = now;
        const damp = 1 - Math.exp(-6.5 * dt);

        const autoSweep = 0.2 + ((Math.sin(now * 0.0005) + 1) * 0.5) * 0.56;
        const target = pointerY * 0.65 + autoSweep * 0.35;
        smoothY += (target - smoothY) * damp;
        renderFrame(smoothY);
      };
      rafId = requestAnimationFrame(tick);

      cleanupEvents = () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        io.disconnect();
        canvas.removeEventListener("pointermove", onPointerMove);
      };
    }

    return () => {
      cancelled = true;
      cleanupEvents();
    };
  }, [paused, reducedMotion, interactive]);

  return (
    <div
      role="img"
      aria-label={label}
      className={`relative h-full w-full overflow-hidden ${className}`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`h-full w-full transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
