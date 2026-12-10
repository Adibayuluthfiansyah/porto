"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/routing";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";

function getVirtualPath(pathname: string) {
  if (pathname === "/") return "~/portfolio";
  if (pathname === "/about") return "~/about.md";
  if (pathname === "/projects") return "~/projects/";
  if (pathname === "/resume") return "~/resume.md";
  if (pathname === "/contact") return "~/.contacts";
  if (pathname.startsWith("/blog/")) return `~/blog/${pathname.slice(6)}.mdx`;
  if (pathname === "/blog") return "~/blog/";
  return `~${pathname}`;
}

export default function StatuslineFooter({
  mode = "NORMAL",
  onOpenCommand,
}: {
  mode?: "NORMAL" | "COMMAND";
  onOpenCommand?: () => void;
}) {
  const t = useTranslations("ide.status");
  const locale = useLocale();
  const pathname = usePathname();
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () =>
      setTime(
        new Date().toLocaleTimeString(locale === "id" ? "id-ID" : "en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, [locale]);

  const isCommand = mode === "COMMAND";

  return (
    <footer className="fixed inset-x-0 bottom-0 z-30 h-(--tmux-statusline) border-t border-border/70 bg-background/90 font-mono text-[11px] backdrop-blur-sm">
      <div className="mx-auto flex h-full w-full max-w-[80rem] items-center justify-between gap-3 px-3 sm:px-6">
        {/* Left: Refined mode pill + branch + virtual path */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span
            className={`shrink-0 border px-2 py-0.5 text-[10px] font-semibold tracking-wider ${
              isCommand
                ? "border-tertiary/40 bg-tertiary/15 text-tertiary"
                : "border-primary/35 bg-primary/12 text-primary"
            }`}
          >
            {mode}
          </span>
          <span className="hidden shrink-0 items-center gap-1 text-on-surface-variant sm:inline-flex">
            <span aria-hidden="true" className="text-outline">git:</span>
            <span>{t("branch")}</span>
          </span>
          <span aria-hidden="true" className="hidden text-border sm:inline">/</span>
          <span className="truncate text-secondary">{getVirtualPath(pathname)}</span>
        </div>

        {/* Right: Airy hints + language switch + clock */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          {onOpenCommand && (
            <button
              type="button"
              onClick={onOpenCommand}
              className="hidden cursor-pointer items-center gap-2 text-outline transition-colors hover:text-primary md:inline-flex"
            >
              <span>1-6 tabs</span>
              <span aria-hidden="true" className="text-border">·</span>
              <span>: cmd</span>
            </button>
          )}
          <LanguageSwitcher />
          <span className="hidden tabular-nums text-outline sm:inline">
            {time || "--:--"}
          </span>
        </div>
      </div>
    </footer>
  );
}
