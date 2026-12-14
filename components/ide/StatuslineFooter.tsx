"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/routing";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";

function getRouteMeta(pathname: string): { path: string; index: string; ft: string } {
  if (pathname === "/") return { path: "~/recon", index: "01/05", ft: "monograph" };
  if (pathname === "/about") return { path: "~/about.md", index: "02/05", ft: "man" };
  if (pathname === "/projects") return { path: "~/projects/", index: "03/05", ft: "exhibit" };
  if (pathname === "/resume") return { path: "~/resume.md", index: "04/05", ft: "pdf" };
  if (pathname === "/contact") return { path: "~/.contacts", index: "05/05", ft: "channel" };
  if (pathname.startsWith("/blog/")) return { path: `~/blog/${pathname.slice(6)}.mdx`, index: "06/06", ft: "mdx" };
  if (pathname === "/blog") return { path: "~/blog/", index: "06/06", ft: "journal" };
  if (pathname === "/recon-gallery") return { path: "~/recon/gallery", index: "LAB", ft: "lab" };
  return { path: `~${pathname}`, index: "--/05", ft: "txt" };
}

const HOME_SECTIONS = [
  { id: "whoami", tag: "hero", idx: "01/05" },
  { id: "capabilities", tag: "capabilities", idx: "02/05" },
  { id: "creed", tag: "creed", idx: "03/05" },
  { id: "evidence", tag: "evidence", idx: "04/05" },
  { id: "channel", tag: "channel", idx: "05/05" },
];

export default function StatuslineFooter({
  mode = "NORMAL",
  onOpenCommand,
}: {
  mode?: "NORMAL" | "INSERT" | "COMMAND";
  onOpenCommand?: () => void;
}) {
  const locale = useLocale();
  const isId = locale === "id";
  const pathname = usePathname();
  const [time, setTime] = useState("");
  const [activeSection, setActiveSection] = useState<{ tag: string; idx: string } | null>(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [scrollLabel, setScrollLabel] = useState("TOP");

  useEffect(() => {
    const update = () =>
      setTime(
        new Date().toLocaleTimeString(isId ? "id-ID" : "en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, [isId]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      const pct = Math.round(ratio * 100);
      setScrollPct(ratio);
      setScrollLabel(pct <= 1 ? "TOP" : pct >= 99 ? "BOT" : `${String(pct).padStart(2, "0")}%`);

      if (pathname === "/") {
        const probeY = window.innerHeight * 0.4;
        let current = HOME_SECTIONS[0];
        for (const s of HOME_SECTIONS) {
          const el = document.getElementById(s.id);
          if (el && el.getBoundingClientRect().top <= probeY) {
            current = s;
          }
        }
        setActiveSection((prev) =>
          prev?.tag === current.tag ? prev : { tag: current.tag, idx: current.idx },
        );
      } else {
        setActiveSection(null);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const meta = getRouteMeta(pathname);
  const livePath =
    pathname === "/" && activeSection ? `~/recon#${activeSection.tag}` : meta.path;
  const liveIndex = pathname === "/" && activeSection ? activeSection.idx : meta.index;

  const modeBadgeClass =
    mode === "COMMAND"
      ? "bg-recon-amber text-[#090B0E]"
      : mode === "INSERT"
        ? "bg-recon-ok text-[#090B0E]"
        : "bg-recon-elevated text-recon-fg border-r border-recon-border";

  return (
    <footer className="fixed inset-x-0 bottom-0 z-40 h-(--tmux-statusline) border-t border-recon-border bg-[#0b0e12] font-mono text-[11px] text-recon-fg">
      {/* GPU Signal Spine progress line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] origin-left bg-recon-amber/85"
        style={{ transform: `scaleX(${scrollPct})` }}
      />

      <div className="site-container flex h-full items-center justify-between gap-2">
        {/* Left Lualine-inspired segmented blocks */}
        <div className="flex h-full min-w-0 items-center">
          <span
            className={`inline-flex h-full shrink-0 items-center px-2.5 text-[10px] font-bold tracking-wider ${modeBadgeClass}`}
          >
            {mode}
          </span>
          <span className="inline-flex h-full min-w-0 items-center bg-recon-surface px-3 text-recon-fg">
            <span className="truncate">{livePath}</span>
          </span>
          <span className="hidden h-full shrink-0 items-center border-l border-recon-border px-2.5 tabular-nums text-recon-amber sm:inline-flex">
            {liveIndex}
          </span>
          <span className="hidden h-full shrink-0 items-center border-l border-recon-border px-2.5 text-recon-muted lg:inline-flex">
            {meta.ft}
          </span>
        </div>

        {/* Right Lualine-inspired telemetry & controls */}
        <div className="flex h-full shrink-0 items-center gap-2.5 sm:gap-3">
          {onOpenCommand && (
            <button
              type="button"
              onClick={onOpenCommand}
              className="hidden cursor-pointer items-center gap-1.5 text-recon-muted transition-colors hover:text-recon-amber md:inline-flex"
            >
              <span>1-5</span>
              <span aria-hidden="true">·</span>
              <span>: cmd</span>
            </button>
          )}
          <span className="hidden text-recon-muted lg:inline">utf-8</span>
          <span className="hidden shrink-0 tabular-nums text-recon-body sm:inline">
            {scrollLabel}
          </span>
          <LanguageSwitcher />
          <span className="hidden h-full items-center bg-recon-surface px-2.5 tabular-nums text-recon-muted sm:inline-flex">
            {time || "--:--"}
          </span>
        </div>
      </div>
    </footer>
  );
}
