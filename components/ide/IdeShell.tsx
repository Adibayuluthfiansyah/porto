"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, routing } from "@/i18n/routing";
import { useReconTransition } from "@/components/recon/TransitionProvider";
import BufferlineHeader, { TMUX_WINDOWS } from "./BufferlineHeader";
import StatuslineFooter from "./StatuslineFooter";
import TerminalShell from "./TerminalShell";
import { useVimKeys } from "./useVimKeys";

export default function IdeShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("ide.header");
  const locale = useLocale();
  const isId = locale === "id";
  const { navigate } = useReconTransition();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [insertMode, setInsertMode] = useState(false);
  const cmdBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOpenShell = () => setCmdOpen(true);
    window.addEventListener("recon:open-shell", onOpenShell);
    return () => window.removeEventListener("recon:open-shell", onOpenShell);
  }, []);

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
      const activeLocale =
        routing.locales.find((supported) => supported === urlLocale) ?? locale;
      navigate(targetWindow.href, { mode: "keyboard", locale: activeLocale });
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
    <div className="flex min-h-dvh flex-col bg-recon-bg text-recon-fg">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-0 focus:z-[200] focus:bg-recon-amber focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:text-[#090B0E]"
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

      {/* Instant 0ms Command Drawer (Emil Kowalski rule for frequent keyboard triggers) */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center px-3 pt-14 sm:pt-20"
          role="dialog"
          aria-modal="true"
          aria-label={isId ? "Palet perintah dan terminal" : "Command palette and shell"}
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
            className="relative z-10 max-h-[calc(100dvh-5rem)] w-full max-w-2xl overflow-y-auto border border-recon-amber bg-recon-bg shadow-2xl"
          >
            <div className="tui-pane-header">
              <span>
                <span className="tui-pane-index">:</span>{" "}
                {isId ? "Navigasi & terminal RECON" : "RECON navigation & shell"}
              </span>
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center px-2 text-recon-muted transition-colors hover:text-recon-fg"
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
                  onClick={() => setCmdOpen(false)}
                  className="terminal-link"
                >
                  <span aria-hidden="true" className="text-recon-amber">
                    {win.key}:
                  </span>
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
