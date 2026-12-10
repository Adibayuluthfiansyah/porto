"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import BufferlineHeader, { TMUX_WINDOWS } from "./BufferlineHeader";
import StatuslineFooter from "./StatuslineFooter";
import TerminalShell from "./TerminalShell";
import { useVimKeys } from "./useVimKeys";

export default function IdeShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("ide.header");
  const router = useRouter();
  const [cmdOpen, setCmdOpen] = useState(false);
  const cmdBtnRef = useRef<HTMLButtonElement | null>(null);

  useVimKeys((key) => {
    if (key === ":" || key === "/") {
      setCmdOpen(true);
      return true;
    }
    const targetWindow = TMUX_WINDOWS.find((w) => w.key === key);
    if (targetWindow) {
      router.push(targetWindow.href);
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (!cmdOpen) return;
    const trigger = cmdBtnRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setCmdOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (trigger?.getClientRects().length) trigger.focus();
    };
  }, [cmdOpen]);

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-0 focus:z-[200] focus:bg-primary focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-on-primary"
      >
        {t("skipToContent")}
      </a>

      <BufferlineHeader onOpenCommand={() => setCmdOpen(true)} cmdBtnRef={cmdBtnRef} />

      <main
        id="main"
        className="w-full min-w-0 flex-1 pt-(--tmux-topbar) pb-[calc(var(--tmux-statusline)+1.25rem)]"
      >
        <span id="top" className="sr-only">
          top
        </span>
        {children}
      </main>

      <StatuslineFooter
        mode={cmdOpen ? "COMMAND" : "NORMAL"}
        onOpenCommand={() => setCmdOpen(true)}
      />

      {cmdOpen && (
        <div
          className="tui-fade fixed inset-0 z-[100] flex items-start justify-center px-3 pt-16 sm:pt-24"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close command palette"
            onClick={() => setCmdOpen(false)}
            className="absolute inset-0 cursor-default bg-black/70"
          />
          <div className="tui-pane relative z-10 w-full max-w-2xl border-primary/50 bg-surface-container">
            <div className="tui-pane-header">
              <span>
                <span className="tui-pane-index">:</span> command palette
              </span>
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="inline-flex min-h-8 min-w-8 cursor-pointer items-center justify-center px-2 text-outline transition-colors hover:text-on-surface"
              >
                [Esc]
              </button>
            </div>
            <TerminalShell compact autoFocus onNavigate={() => setCmdOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
