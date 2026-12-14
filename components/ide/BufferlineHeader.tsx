"use client";

import { Link, usePathname } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";

export const TMUX_WINDOWS = [
  { key: "1", en: "Home", id: "Home", href: "/" },
  { key: "2", en: "About", id: "Profil", href: "/about" },
  { key: "3", en: "Projects", id: "Proyek", href: "/projects" },
  { key: "4", en: "CV", id: "CV", href: "/resume" },
  { key: "5", en: "Contact", id: "Kontak", href: "/contact" },
  { key: "6", en: "Notes", id: "Catatan", href: "/blog" },
] as const;

export default function BufferlineHeader({
  onOpenCommand,
  cmdBtnRef,
}: {
  onOpenCommand: () => void;
  cmdBtnRef?: React.Ref<HTMLButtonElement>;
}) {
  const text = useTranslations("ide.header");
  const isId = useLocale() === "id";
  const pathname = usePathname();
  const windows = TMUX_WINDOWS.filter(
    (win) => win.href !== "/blog" || pathname.startsWith("/blog"),
  );

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-(--tmux-topbar) border-b border-recon-border bg-[#0b0e12]/95 font-mono text-xs backdrop-blur-sm">
      <div className="site-container flex h-full items-center justify-between gap-2 max-sm:px-2">
        {/* Session badge (tmux-style left anchor) */}
        <Link
          href="/"
          className="hidden h-full shrink-0 items-center gap-2 border-r border-recon-border pr-4 text-recon-fg transition-colors hover:text-recon-amber md:flex"
        >
          <span aria-hidden="true" className="text-recon-amber">▌</span>
          <span className="font-semibold tracking-tight">adibayu@recon</span>
          <span aria-hidden="true" className="text-[10px] text-recon-muted">
            [0]
          </span>
        </Link>

        {/* Numbered Buffer Tabs */}
        <nav
          aria-label={text("menuLabel")}
          className="flex h-full min-w-0 flex-1 items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:justify-center sm:gap-0"
        >
          {windows.map((win) => {
            const active =
              pathname === win.href ||
              (win.href !== "/" && pathname.startsWith(`${win.href}/`));
            const secondary = win.href === "/about" || win.href === "/blog";
            return (
              <Link
                key={win.href}
                href={win.href}
                aria-current={active ? "page" : undefined}
                className={`terminal-tab relative h-full min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap px-2 transition-colors sm:px-3.5 ${
                  secondary ? "hidden sm:flex" : "flex"
                } ${
                  active
                    ? "bg-recon-surface font-semibold text-recon-fg"
                    : "text-recon-body hover:bg-recon-surface/50 hover:text-recon-fg"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`hidden text-[11px] tabular-nums md:inline ${
                    active ? "text-recon-amber" : "text-recon-muted"
                  }`}
                >
                  {win.key}:
                </span>
                <span>{isId ? win.id : win.en}</span>
              </Link>
            );
          })}
        </nav>

        {/* Tactile Shell Keycap Trigger */}
        <button
          ref={cmdBtnRef}
          type="button"
          onClick={onOpenCommand}
          aria-label={isId ? "Buka menu dan terminal" : "Open menu and terminal"}
          title={isId ? "Buka terminal (: atau /)" : "Open shell (: or /)"}
          className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-recon-border bg-recon-surface px-2.5 text-recon-fg transition-colors hover:border-recon-amber hover:text-recon-amber"
        >
          <kbd aria-hidden="true" className="font-bold text-recon-amber">:</kbd>
          <span className="hidden text-[11px] min-[360px]:inline">Shell</span>
        </button>
      </div>
    </header>
  );
}
