"use client";

import { useEffect, useState } from "react";

const SCENES = [
  { id: "whoami", code: "00", en: "Identity", idLabel: "Identitas" },
  { id: "capabilities", code: "01", en: "Capabilities", idLabel: "Bidang" },
  { id: "creed", code: "02", en: "CREED", idLabel: "CREED" },
  { id: "evidence", code: "03", en: "Evidence", idLabel: "Bukti & Karya" },
  { id: "channel", code: "04", en: "Channel", idLabel: "Kontak" },
] as const;

export default function SignalSpine({ isId }: { isId: boolean }) {
  const [activeId, setActiveId] = useState<string>("whoami");
  const [progress, setProgress] = useState(0);
  const [direction, setDirection] = useState<"down" | "up">("down");

  useEffect(() => {
    let prevY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - prevY) > 4) {
        setDirection(y >= prevY ? "down" : "up");
        prevY = y;
      }
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setProgress(Math.min(1, Math.max(0, y / max)));

      const probe = window.innerHeight * 0.42;
      let current: string = SCENES[0].id;
      for (const s of SCENES) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= probe) {
          current = s.id;
        }
      }
      setActiveId(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      aria-label={isId ? "Navigasi bagian halaman" : "Page section navigation"}
      className="fixed top-1/2 right-3 z-30 hidden -translate-y-1/2 flex-col items-end gap-2 font-mono text-[10px] xl:flex"
    >
      <span aria-hidden="true" className="pr-2 text-recon-muted tabular-nums">
        {direction === "down" ? "▼" : "▲"}
      </span>

      <div className="relative flex flex-col items-end gap-3 py-2 pr-2.5">
        <div
          aria-hidden="true"
          className="absolute top-2 right-0 bottom-2 w-px bg-recon-border"
        />
        <div
          aria-hidden="true"
          className="absolute top-2 right-0 bottom-2 w-px origin-top bg-recon-amber"
          style={{ transform: `scaleY(${progress})` }}
        />

        {SCENES.map((scene) => {
          const active = activeId === scene.id;
          const label = isId ? scene.idLabel : scene.en;
          return (
            <a
              key={scene.id}
              href={`#${scene.id}`}
              aria-label={`${scene.code} ${label}`}
              title={label}
              aria-current={active ? "location" : undefined}
              className={`tabular-nums transition-colors ${
                active
                  ? "font-bold text-recon-amber"
                  : "text-recon-muted hover:text-recon-fg"
              }`}
            >
              {scene.code}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
