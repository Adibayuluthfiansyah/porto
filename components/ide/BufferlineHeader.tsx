"use client";

import { Link, usePathname } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";

export const TMUX_WINDOWS = [
  { key: "1", en: "Home", id: "Home", href: "/" },
  { key: "2", en: "About", id: "Profil", href: "/about" },
  { key: "3", en: "Projects", id: "Proyek", href: "/projects" },
  { key: "4", en: "Notes", id: "Catatan", href: "/blog" },
  { key: "5", en: "CV", id: "CV", href: "/resume" },
  { key: "6", en: "Contact", id: "Kontak", href: "/contact" },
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
  const windows = TMUX_WINDOWS.filter((win) => win.href !== "/blog" || pathname.startsWith("/blog"));

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-(--tmux-topbar) border-b border-dark-border bg-ink/95 font-mono text-xs backdrop-blur-sm">
      <div className="site-container flex h-full items-center justify-between gap-2 max-sm:px-2">
        <Link href="/" className="hidden shrink-0 items-center gap-2 text-white-wash hover:text-pink-dark md:flex">
          <span aria-hidden="true" className="size-1.5 bg-pink-dark" />
          <span>adibayu@portfolio</span>
        </Link>
        <nav aria-label={text("menuLabel")} className="flex min-w-0 flex-1 items-center justify-between gap-0.5 sm:justify-center sm:gap-2">
          {windows.map((win) => {
            const active = pathname === win.href || (win.href !== "/" && pathname.startsWith(`${win.href}/`));
            const secondary = win.href === "/about" || win.href === "/blog";
            return (
              <Link
                key={win.href}
                href={win.href}
                aria-current={active ? "page" : undefined}
                className={`terminal-tab relative min-h-11 shrink-0 items-center gap-1 whitespace-nowrap px-1.5 sm:px-3 ${secondary ? "hidden sm:flex" : "flex"} ${active ? "font-semibold text-white-wash" : "text-reading hover:text-white-wash"}`}
              >
                <span aria-hidden="true" className="hidden text-muted-olive md:inline">{win.key}:</span>
                {isId ? win.id : win.en}
              </Link>
            );
          })}
        </nav>
        <button
          ref={cmdBtnRef}
          type="button"
          onClick={onOpenCommand}
          aria-label={isId ? "Buka menu dan terminal" : "Open menu and terminal"}
          title={isId ? "Buka menu dan terminal (: atau /)" : "Open menu and terminal (: or /)"}
          className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 px-1.5 text-white-wash hover:text-pink-dark sm:px-2"
        >
          <span aria-hidden="true" className="font-bold text-pink-dark">:</span>
          <span>Menu</span>
        </button>
      </div>
    </header>
  );
}
