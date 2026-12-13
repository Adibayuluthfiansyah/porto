"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, routing, useRouter } from "@/i18n/routing";
import BufferlineHeader, { TMUX_WINDOWS } from "./BufferlineHeader";
import StatuslineFooter from "./StatuslineFooter";
import TerminalShell from "./TerminalShell";
import { useVimKeys } from "./useVimKeys";

export default function IdeShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("ide.header");
  const locale = useLocale();
  const isId = locale === "id";
  const router = useRouter();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [insertMode, setInsertMode] = useState(false);
  const cmdBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const isEditable = (el: EventTarget | null) =>
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      (el instanceof HTMLElement && el.isContentEditable);

    const onFocusIn = (e: FocusEvent) => {
      if (isEditable(e.target)) setInsertMode(true);
    };
    const onFocusOut = (e: FocusEvent) => {
      if (isEditable(e.target)) setInsertMode(false);
    };
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  useVimKeys((key) => {
    if (key === ":" || key === "/") {
      setCmdOpen(true);
      return true;
    }
    const targetWindow = TMUX_WINDOWS.find((w) => w.key === key);
    if (targetWindow) {
      const urlLocale = window.location.pathname.split("/")[1];
      const activeLocale = routing.locales.find((supported) => supported === urlLocale) ?? locale;
      router.push(targetWindow.href, { locale: activeLocale });
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (!cmdOpen) return;
    const trigger = cmdBtnRef.current;
    if (window.matchMedia("(pointer: coarse)").matches) {
      dialogRef.current?.querySelector("button")?.focus();
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setCmdOpen(false);
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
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
    <div className="flex min-h-dvh flex-col bg-ink text-white-wash">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-0 focus:z-[200] focus:bg-pink focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:text-[#0c0d08]"
      >
        {t("skipToContent")}
      </a>

      <BufferlineHeader onOpenCommand={() => setCmdOpen(true)} cmdBtnRef={cmdBtnRef} />

      <main
        id="main"
        className="w-full min-w-0 flex-1 overflow-x-clip pt-(--tmux-topbar) pb-(--tmux-statusline)"
      >
        <span id="top" className="sr-only">
          top
        </span>
        {children}
      </main>

      <StatuslineFooter
        mode={cmdOpen ? "COMMAND" : insertMode ? "INSERT" : "NORMAL"}
        onOpenCommand={() => setCmdOpen(true)}
      />

      {cmdOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center px-3 pt-16 sm:pt-24"
          role="dialog"
          aria-modal="true"
          aria-label={isId ? "Palet perintah" : "Command palette"}
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label={isId ? "Tutup palet perintah" : "Close command palette"}
            onClick={() => setCmdOpen(false)}
            className="absolute inset-0 cursor-default bg-black/75"
          />
          <div
            ref={dialogRef}
            className="terminal-window relative z-10 max-h-[calc(100dvh-5rem)] w-full max-w-xl overflow-y-auto border border-pink bg-ink shadow-2xl"
          >
            <div className="tui-pane-header">
              <span>
                <span className="tui-pane-index">:</span>{" "}
                {isId ? "Menu dan terminal" : "Menu and terminal"}
              </span>
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center px-2 text-muted-olive transition-colors hover:text-white-wash"
              >
                [Esc]
              </button>
            </div>
            <nav aria-label={t("menuLabel")} className="flex flex-wrap gap-x-3 border-b border-dark-border px-4 font-mono text-xs">
              {TMUX_WINDOWS.map((win) => (
                <Link key={win.href} href={win.href} onClick={() => setCmdOpen(false)} className="terminal-link">
                  <span aria-hidden="true" className="text-pink-dark">{win.key}:</span>
                  {isId ? win.id : win.en}
                </Link>
              ))}
            </nav>
            <TerminalShell compact autoFocus onNavigate={() => setCmdOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
