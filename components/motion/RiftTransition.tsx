"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";

const strips = Array.from({ length: 192 }, (_, index) => {
  const position = index / 191;
  const noise = Math.sin(index * 31.17) * 7925;
  const roughness = noise - Math.floor(noise);
  const ridge = Math.sin(position * 17) + 0.45 * Math.sin(position * 43);
  return {
    depth: Math.sin(position * Math.PI) * (0.46 + roughness * 0.42),
    drift: ridge * 0.13 + (roughness - 0.5) * 0.1,
    roughness,
  };
});

export function PageRift() {
  const pathname = usePathname();
  const previous = useRef(pathname);
  const canvas = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    const surface = canvas.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (!surface || reduced.matches) return;
    const context = surface.getContext("2d");
    if (!context) return;

    surface.hidden = false;
    const width = surface.width = surface.clientWidth;
    const height = surface.height = surface.clientHeight;
    const step = width / strips.length;
    let frame = 0;
    const finish = () => {
      cancelAnimationFrame(frame);
      surface.hidden = true;
      surface.width = 0;
    };
    const start = performance.now();
    const draw = (now: number) => {
      const progress = Math.max(0, (now - start) / 520);
      if (progress >= 1) {
        finish();
        return;
      }
      context.clearRect(0, 0, width, height);
      strips.forEach(({ drift, depth, roughness }, index) => {
        const x = Math.floor(index * step);
        const span = Math.ceil(step) + 1;
        const split = height * (0.5 + drift * 0.42);
        const t = Math.max(0, Math.min(1, (progress - 0.12 * (1 - depth)) / 0.88));
        const opening = t * t * (3 - 2 * t);
        const gap = opening * height * 0.7;
        const top = Math.round(split - gap);
        const bottom = Math.round(split + gap);
        context.fillStyle = "#050606";
        context.fillRect(x, 0, span, Math.max(0, top));
        context.fillRect(x, bottom, span, Math.max(0, height - bottom));
        context.fillStyle = roughness > 0.94 ? "#ffe2e5" : "#ff3154";
        context.fillRect(x, top, span, 2);
        context.fillRect(x, bottom, span, 2);
        if (roughness > 0.6) {
          const length = Math.min(gap, roughness * 38);
          context.fillStyle = "#8e112a";
          context.fillRect(x, top + length, span * 2, 2);
          context.fillRect(x, bottom - length, span, 3);
        }
      });
      frame = requestAnimationFrame(draw);
    };
    draw(start);
    reduced.addEventListener("change", finish);
    window.addEventListener("resize", finish);
    return () => {
      finish();
      reduced.removeEventListener("change", finish);
      window.removeEventListener("resize", finish);
    };
  }, [pathname]);

  return (
    <canvas
      ref={canvas}
      hidden
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-(--tmux-topbar) z-30 h-[calc(100dvh-var(--tmux-topbar)-var(--tmux-statusline))] w-full motion-reduce:hidden"
    />
  );
}

export default function RiftTransition({ outgoing, children }: {
  outgoing: ReactNode;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = root.current;
    const surface = canvas.current;
    const context = surface?.getContext("2d");
    if (!stage || !surface || !context) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const draw = () => {
      frame = 0;
      const bounds = surface.getBoundingClientRect();
      const width = Math.round(bounds.width);
      const height = Math.round(bounds.height);
      const center = bounds.top + height / 2;
      if (reduced.matches || center < -height || center > innerHeight + height) {
        stage.style.removeProperty("--collapse");
        stage.style.removeProperty("--out-cut");
        stage.style.removeProperty("--in-cut");
        context.clearRect(0, 0, surface.width, surface.height);
        return;
      }
      if (surface.width !== width || surface.height !== height) {
        surface.width = width;
        surface.height = height;
      }
      const remaining = document.documentElement.scrollHeight - scrollY - innerHeight;
      const end = Math.max(innerHeight * 0.18, center - remaining);
      const progress = Math.min(1, Math.max(0, (innerHeight - center) / Math.max(1, innerHeight - end)));
      const collapse = progress === 1 ? 0 : Math.sin(progress * Math.PI);
      stage.style.setProperty("--collapse", String(collapse));
      context.clearRect(0, 0, width, height);
      if (collapse < 0.01) {
        stage.style.removeProperty("--out-cut");
        stage.style.removeProperty("--in-cut");
        return;
      }

      const outgoing = ["100% 0", "0 0"];
      const incoming = ["100% 100%", "0 100%"];
      const step = width / strips.length;
      strips.forEach(({ depth, drift, roughness }, index) => {
        const x = Math.floor(index * step);
        const length = Math.round(height * 0.44 * depth * collapse);
        const split = Math.round(height * (0.5 + drift * collapse));
        const gap = Math.round(length * Math.max(0, Math.min(1, progress * 2.6 - 0.53)));
        const right = ((index + 1) * 100 / strips.length).toFixed(3);
        const left = (index * 100 / strips.length).toFixed(3);
        const top = Math.min(36, Math.round(gap * 0.91));
        const bottom = Math.min(34, Math.round(gap * 0.88));
        outgoing.push(`${left}% calc(100% - ${top}px)`, `${right}% calc(100% - ${top}px)`);
        incoming.push(`${left}% ${bottom}px`, `${right}% ${bottom}px`);
        const upper = Math.max(1, split - gap);
        const lower = Math.min(height - 1, split + Math.round(gap * (1.2 - roughness)));
        context.globalAlpha = collapse;
        context.fillStyle = "#12070a";
        context.fillRect(x, upper, Math.ceil(step), lower - upper);
        context.fillStyle = roughness > 0.95 ? "#ffabb6" : "#e21b3e";
        context.globalAlpha = collapse * (0.45 + depth * 0.6);
        context.fillRect(x, upper, Math.ceil(step), 1);
        context.fillRect(x, lower, Math.ceil(step), 1);
        if (roughness > 0.55) {
          const shard = Math.ceil(roughness * step * 3);
          context.fillRect(x - shard, upper + Math.round(gap * 0.23), shard, 2);
          context.fillRect(x, lower - Math.round(gap * 0.36), shard, 1);
        }
        context.globalAlpha = 1;
      });
      stage.style.setProperty("--out-cut", `polygon(${outgoing.join(",")})`);
      stage.style.setProperty("--in-cut", `polygon(${incoming.join(",")})`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(stage);
    reduced.addEventListener("change", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      reduced.removeEventListener("change", schedule);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div ref={root} className="rift">
      <div className="rift-out">{outgoing}</div>
      <div className="relative z-10 h-12 bg-ink motion-reduce:h-px" aria-hidden="true">
        <canvas ref={canvas} className="pointer-events-none absolute top-1/2 h-[clamp(7rem,16vh,9.5rem)] w-full -translate-y-1/2 motion-reduce:hidden" />
      </div>
      <div className="rift-in">{children}</div>
    </div>
  );
}
