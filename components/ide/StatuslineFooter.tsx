"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/routing";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";

function getRouteMeta(pathname: string): { path: string; index: string } {
  if (pathname === "/") return { path: "~/portfolio", index: "01/06" };
  if (pathname === "/about") return { path: "~/about.md", index: "02/06" };
  if (pathname === "/projects") return { path: "~/projects/", index: "03/06" };
  if (pathname.startsWith("/blog/")) return { path: `~/blog/${pathname.slice(6)}.mdx`, index: "04/06" };
  if (pathname === "/blog") return { path: "~/blog/", index: "04/06" };
  if (pathname === "/resume") return { path: "~/resume.md", index: "05/06" };
  if (pathname === "/contact") return { path: "~/.contacts", index: "06/06" };
  return { path: `~${pathname}`, index: "--/06" };
}

const HOME_SECTIONS = [
  { id: "whoami", tag: "root", idx: "01/05" },
  { id: "shell", tag: "shell", idx: "02/05" },
  { id: "projects", tag: "projects", idx: "03/05" },
  { id: "about-preview", tag: "dossier", idx: "04/05" },
  { id: "contact-preview", tag: "comms", idx: "05/05" },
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
      const pct = Math.round((window.scrollY / max) * 100);
      setScrollLabel(pct <= 1 ? "TOP" : pct >= 99 ? "BOT" : `${String(pct).padStart(2, "0")}%`);

      if (pathname === "/") {
        const probeY = window.innerHeight * 0.38;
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
    pathname === "/" && activeSection ? `~/portfolio#${activeSection.tag}` : meta.path;
  const liveIndex = pathname === "/" && activeSection ? activeSection.idx : meta.index;

  const modeBadgeClass =
    mode === "COMMAND"
      ? "bg-pink text-white"
      : mode === "INSERT"
        ? "bg-white-wash text-[#050606]"
        : "bg-[#1a1f1f] text-white-wash border border-dark-border";

  return (
    <footer className="fixed inset-x-0 bottom-0 z-40 h-(--tmux-statusline) border-t border-dark-border bg-[#090b0b] font-mono text-[11px] text-white-wash">
      <div className="mx-auto flex h-full w-full max-w-[1920px] items-center justify-between gap-3 px-3 sm:px-8">
        {/* Live Vim/Tmux statusline — real route, active section, scroll %, and mode */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span
            className={`shrink-0 px-2 py-0.5 text-[10px] font-bold tracking-wider transition-colors ${modeBadgeClass}`}
          >
            {mode}
          </span>
          <span className="truncate text-white-wash">{livePath}</span>
          <span aria-hidden="true" className="hidden text-dark-border sm:inline">
            │
          </span>
          <span className="hidden shrink-0 tabular-nums text-sage sm:inline">{liveIndex}</span>
        </div>

        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          {onOpenCommand && (
            <button
              type="button"
              onClick={onOpenCommand}
              className="hidden cursor-pointer items-center gap-2 text-muted-olive transition-colors hover:text-sage md:inline-flex"
            >
              <span>{isId ? "1-6 tab" : "1-6 tabs"}</span>
              <span aria-hidden="true">·</span>
              <span>: cmd</span>
            </button>
          )}
          <span className="hidden shrink-0 tabular-nums text-muted-olive sm:inline">
            {scrollLabel}
          </span>
          <LanguageSwitcher />
          <span className="hidden tabular-nums text-muted-olive sm:inline">
            {time || "--:--"}
          </span>
        </div>
      </div>
    </footer>
  );
}
