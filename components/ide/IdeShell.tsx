"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, routing, usePathname, useRouter } from "@/i18n/routing";
import { useReconTransition } from "@/components/recon/TransitionProvider";
import { TMUX_WINDOWS } from "./BufferlineHeader";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";
import "./estuary.css";
import "./motion.css";
import TerminalShell from "./TerminalShell";
import { useVimKeys } from "./useVimKeys";

export default function IdeShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("ide.header");
  const locale = useLocale();
  const isId = locale === "id";
  const { navigate } = useReconTransition();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const dismiss = () => {
    setCmdOpen(false);
    setClosing(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  };
  const path = usePathname();
  const router = useRouter();
  const cmdBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOpenShell = () => setCmdOpen(true);
    window.addEventListener("recon:open-shell", onOpenShell);
    return () => window.removeEventListener("recon:open-shell", onOpenShell);
  }, []);

  useVimKeys((key) => {
    if (key === ":" || key === "/") {
      setCmdOpen(true);
      return true;
    }
    const targetWindow = TMUX_WINDOWS.find((w) => w.key === key);
    if (targetWindow) {
      const urlLocale = window.location.pathname.split("/")[1];
      const activeLocale =
        routing.locales.find((supported) => supported === urlLocale) ?? locale;
      navigate(targetWindow.href, { mode: "keyboard", locale: activeLocale });
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (!closing) return;
    const timeout = setTimeout(() => setClosing(false), 145);
    return () => clearTimeout(timeout);
  }, [closing]);
  useEffect(() => {
    if (!cmdOpen) return;
    const trigger = cmdBtnRef.current;
    if (
      window.matchMedia("(pointer: coarse)").matches ||
      !dialogRef.current?.contains(document.activeElement)
    ) {
      dialogRef.current
        ?.querySelector<HTMLElement>(
          window.matchMedia("(pointer: coarse)").matches ? "button" : "input",
        )
        ?.focus();
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        dismiss();
        return;
      }
      if (!e.defaultPrevented && e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (trigger?.getClientRects().length) trigger.focus();
    };
  }, [cmdOpen]);

  return (
    <div className="estuary">
      <a
        inert={cmdOpen}
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-0 focus:z-[200] focus:bg-recon-amber focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:text-[#090B0E]"
      >
        {t("skipToContent")}
      </a>

      <header inert={cmdOpen} className="riverhead">
        <Link
          href="/"
          prefetch={false}
          onPointerEnter={() => router.prefetch("/")}
          onFocus={() => router.prefetch("/")}
          aria-label={isId ? "Beranda" : "Home"}
          className="riverbrand"
        >
          <svg
            aria-hidden="true"
            viewBox="-55 -45 590 550"
            stroke="currentColor"
            fill="none"
            strokeWidth="6"
          >
            {Array.from({ length: 9 }, (_, i) => (
              <path
                key={i}
                transform={`rotate(${(i - 4) * 2} 240 240) translate(${(i - 4) * 8} 0)`}
                d="M380 82Q319 42 276 48C141 57 29 195 24 335C21 421 61 464 128 453Q214 441 300 282L280 369C257 483 354 487 457 353L449 344Q347 434 385 316L472 32L403 58ZM354 123C324 247 217 401 158 392C82 379 192 74 297 78Q354 77 354 123Z"
              />
            ))}
          </svg>
        </Link>
        <nav className="river-nav" aria-label={t("menuLabel")}>
          {TMUX_WINDOWS.map((win) => (
            <Link
              key={win.key}
              href={win.href}
              prefetch={false}
              onPointerEnter={() => router.prefetch(win.href)}
              onFocus={() => router.prefetch(win.href)}
              aria-current={path === win.href ? "page" : undefined}
            >
              {isId ? (win.key === "1" ? "Beranda" : win.id) : win.en}
            </Link>
          ))}
        </nav>
        <div className="river-tools">
          <LanguageSwitcher />
          <button
            ref={cmdBtnRef}
            onClick={() => setCmdOpen(true)}
            aria-haspopup="dialog"
          >
            <span aria-hidden="true">: </span>Terminal
          </button>
        </div>
      </header>
      <main inert={cmdOpen} id="main" tabIndex={-1}>
        <span id="top" />
        {children}
      </main>
      {(cmdOpen || closing) && (
        <div
          inert={!cmdOpen}
          className="shell-overlay fixed inset-0 z-[100] flex items-start justify-center px-3 pt-14 sm:pt-20"
          role="dialog"
          aria-modal="true"
          aria-label={
            isId ? "Palet perintah dan terminal" : "Command palette and shell"
          }
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label={isId ? "Tutup palet perintah" : "Close command palette"}
            onClick={dismiss}
            className="absolute inset-0 cursor-default bg-black/75"
          />
          <div
            ref={dialogRef}
            className="relative z-10 max-h-[calc(100dvh-5rem)] w-full max-w-2xl overflow-y-auto border border-recon-border bg-recon-bg shadow-2xl"
          >
            <div className="tui-pane-header">
              <span>
                <span className="tui-pane-index">:</span>{" "}
                {isId ? "Navigasi & terminal" : "Navigation & terminal"}
              </span>
              <button
                type="button"
                onClick={dismiss}
                className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center px-2 text-recon-muted transition-colors hover:text-recon-fg"
              >
                [Esc]
              </button>
            </div>
            <nav
              aria-label={t("menuLabel")}
              className="flex flex-wrap gap-x-4 border-b border-recon-border px-4 font-mono text-xs"
            >
              {TMUX_WINDOWS.map((win) => (
                <Link
                  key={win.href}
                  href={win.href}
                  onClick={dismiss}
                  className="terminal-link"
                >
                  <span aria-hidden="true" className="text-recon-muted">
                    {win.key}:
                  </span>
                  {isId ? (win.key === "1" ? "Beranda" : win.id) : win.en}
                </Link>
              ))}
            </nav>
            <TerminalShell
              compact
              autoFocus
              onNavigate={() => setCmdOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
