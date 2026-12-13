"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

const sequence = [
  { name: "type", start: 180, duration: 2250 },
  { name: "ascii", start: 580, duration: 3100 },
  { name: "bio", start: 1760, duration: 1600 },
  { name: "links", start: 2810, duration: 1320 },
  { name: "shell", start: 3500, duration: 1800 },
];

export default function SectionBuilder({ children, replay }: { children: ReactNode; replay: number }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const stage = root.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (!stage) return;
    stage.classList.remove("builder-pending");
    if (reduced.matches || stage.getBoundingClientRect().bottom < 0) return;

    const animations: Animation[] = [];
    const overlay = document.createElement("div");
    overlay.className = "builder-overlay";
    overlay.setAttribute("aria-hidden", "true");
    stage.appendChild(overlay);
    const bounds = stage.getBoundingClientRect();
    const controls = new AbortController();
    const { signal } = controls;

    function finish() {
      controls.abort();
      animations.forEach((animation) => animation.cancel());
      overlay.remove();
      stage?.removeAttribute("data-assembling");
    }

    stage.dataset.assembling = "";
    sequence.forEach(({ name, start, duration }, index) => {
      const target = stage.querySelector<HTMLElement>(`[data-build="${name}"]`);
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const x = rect.left - bounds.left;
      const y = rect.top - bounds.top;
      const guide = document.createElement("div");
      guide.className = "builder-guide";
      Object.assign(guide.style, {
        left: `${x}px`, top: `${y}px`, width: `${rect.width}px`, height: `${rect.height}px`,
      });
      const cursor = document.createElement("span");
      cursor.className = "builder-pointer";
      cursor.textContent = name;
      overlay.append(guide, cursor);

      const move = (left: number, top: number) =>
        `translate3d(${Math.min(bounds.width - 70, left)}px, ${Math.min(bounds.height - 36, top)}px, 0)`;
      const corner = move(x + rect.width, y + rect.height);
      const frames: Keyframe[] = [
        { transform: move(bounds.width * (index % 2 ? 0.14 : 0.8), Math.min(innerHeight, bounds.height) * 0.4), opacity: 0, offset: 0 },
        { transform: move(x, y), opacity: 1, offset: 0.15 },
        { transform: corner, opacity: 1, offset: 0.35 },
      ];
      animations.push(guide.animate([
        { transform: "scale(0)", opacity: 0, offset: 0 },
        { transform: "scale(1)", opacity: 1, offset: 0.25 },
        { transform: "scale(1)", opacity: 0.55, offset: 0.78 },
        { transform: "scale(1)", opacity: 0, offset: 1 },
      ], { delay: start + duration * 0.15, duration: duration * 0.8, fill: "both" }));

      const parts = target.querySelectorAll<HTMLElement>("[data-part]");
      const rows = parts.length ? Array.from(parts) : [target];
      const slot = 0.49 / rows.length;
      rows.forEach((row, rowIndex) => {
        const box = row.getBoundingClientRect();
        const from = 0.41 + rowIndex * slot;
        const portrait = name === "ascii";
        const endX = box.right - bounds.left;
        const rowY = box.top - bounds.top;
        frames.push(
          { transform: move(portrait ? x + rect.width * 0.8 : box.left - bounds.left, rowY), offset: from },
          { transform: move(endX, rowY + box.height * (portrait ? 1 : 0.75)), offset: from + slot * 0.92 },
        );
        animations.push(row.animate([
          { clipPath: portrait ? "inset(0 0 100% 0)" : "inset(0 100% 0 0)" },
          { clipPath: "inset(0)" },
        ], {
          delay: start + from * duration,
          duration: slot * duration * 0.92,
          easing: name === "type" ? `steps(${row.textContent?.trim().length || 1})` : "linear",
          fill: "backwards",
        }));
      });
      frames.push({ transform: corner, opacity: 0, offset: 1 });
      animations.push(cursor.animate(frames, { delay: start, duration, fill: "both" }));
    });

    const timer = window.setTimeout(finish, 5350);
    stage.addEventListener("focusin", finish, { signal });
    stage.addEventListener("pointerdown", finish, { signal });
    window.addEventListener("scroll", finish, { passive: true, signal });
    window.addEventListener("keydown", finish, { signal });
    window.addEventListener("resize", finish, { signal });
    reduced.addEventListener("change", finish, { signal });
    return () => {
      clearTimeout(timer);
      finish();
    };
  }, [replay]);

  return <div ref={root} className="builder-pending relative isolate overflow-clip">{children}</div>;
}
