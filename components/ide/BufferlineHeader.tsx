"use client";

import { Link, usePathname } from "@/i18n/routing";
import { useTranslations } from "next-intl";

export const TMUX_WINDOWS = [
  { index: 0, key: "1", name: "home", href: "/" as const },
  { index: 1, key: "2", name: "about", href: "/about" as const },
  { index: 2, key: "3", name: "projects", href: "/projects" as const },
  { index: 3, key: "4", name: "blog", href: "/blog" as const },
  { index: 4, key: "5", name: "resume", href: "/resume" as const },
  { index: 5, key: "6", name: "contact", href: "/contact" as const },
];

export default function BufferlineHeader({
  onOpenCommand,
  cmdBtnRef,
}: {
  onOpenCommand: () => void;
  cmdBtnRef?: React.Ref<HTMLButtonElement>;
}) {
  const th = useTranslations("ide.header");
  const pathname = usePathname();

  return (
    <header className="fixed inset-x-0 top-0 z-30 h-(--tmux-topbar) border-b border-border/70 bg-background/90 font-mono text-xs backdrop-blur-sm">
      <div className="mx-auto flex h-full w-full max-w-[80rem] items-center justify-between gap-2 px-3 sm:px-6">
        {/* Left: Calm terminal session identity */}
        <Link
          href="/"
          className="hidden shrink-0 items-center gap-2 py-1 text-on-surface transition-colors hover:text-primary md:flex"
        >
          <span aria-hidden="true" className="size-1.5 bg-primary" />
          <span className="font-semibold tracking-tight">adibayu</span>
          <span aria-hidden="true" className="text-outline/70">~/</span>
        </Link>

        {/* Center: Clean borderless Tmux window strip */}
        <nav
          aria-label={th("menuLabel")}
          className="no-scrollbar flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto md:justify-center"
        >
          {TMUX_WINDOWS.map((win) => {
            const isActive =
              win.href === "/"
                ? pathname === "/"
                : pathname === win.href || pathname.startsWith(`${win.href}/`);
            return (
              <Link
                key={win.href}
                href={win.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex min-h-11 shrink-0 items-center px-2.5 whitespace-nowrap transition-colors focus-visible:-outline-offset-4 sm:min-h-8 sm:px-3 ${
                  isActive
                    ? "bg-surface-container-high/90 font-medium text-primary"
                    : "text-on-surface-variant hover:bg-surface-container/80 hover:text-on-surface"
                }`}
              >
                <span className={isActive ? "text-primary/80" : "text-outline/70"}>
                  {win.index}:
                </span>
                <span>{win.name}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-primary"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Sleek command keycap trigger */}
        <div className="flex shrink-0 items-center">
          <button
            ref={cmdBtnRef}
            type="button"
            onClick={onOpenCommand}
            aria-label="Open command palette"
            title="Command palette ( : or / )"
            className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 border border-border/80 bg-surface-container px-2.5 text-[11px] text-on-surface-variant transition-colors hover:border-primary/60 hover:text-on-surface sm:min-h-7 sm:min-w-0"
          >
            <span className="font-semibold text-primary">:</span>
            <span className="hidden sm:inline">cmd</span>
          </button>
        </div>
      </div>
    </header>
  );
}
