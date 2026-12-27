"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, routing, usePathname } from "@/i18n/routing";
import { useReconTransition } from "@/components/recon/TransitionProvider";
import { pages, isCurrent, returnToOpening } from "@/components/afterimage/navigation";

import Bar, { currentChapter } from "@/components/afterimage/Bar";
import "../afterimage/inside.css";
import "./terminal.css";
import dynamic from "next/dynamic";
import { useVimKeys } from "./useVimKeys";

const TerminalShell = dynamic(() => import("./TerminalShell"), {
  loading: () => <p role="status" className="command-guide">$ …</p>,
});

export default function IdeShell({ children, journey = false }: { children: React.ReactNode; journey?: boolean }) {
  const t = useTranslations("ide.header");
  const locale = useLocale();
  const isId = locale === "id";
  const { navigate } = useReconTransition();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [section, setSection] = useState("");
  const dismiss = () => {
    setCmdOpen(false);
    setClosing(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  };
  const path = usePathname();

  useEffect(() => {
    const entry = window.history.state;
    const route = window.location.href.split("#")[0];
    function retainRoute(event: HashChangeEvent) {
      if (!entry || window.history.state !== null) return;
      if (event.oldURL.split("#")[0] !== route || event.newURL.split("#")[0] !== route) return;
      window.history.replaceState(entry, "");
    }
    window.addEventListener("hashchange", retainRoute);
    return () => window.removeEventListener("hashchange", retainRoute);
  }, [path]);

  const cmdBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  const origin = useRef<HTMLElement | null>(null);
  const open = useCallback(() => {
    if (dialogRef.current?.closest('[aria-modal="true"]:not([inert])')) return;
    document.querySelector<HTMLDialogElement>("dialog[data-navigation][open]")?.close();
    const active = document.activeElement;
    origin.current = active instanceof HTMLElement && active !== document.body ? active : cmdBtnRef.current;
    setSection(journey ? currentChapter() : document.querySelector(".exhibit-index button[aria-pressed=true]")?.id ?? "");
    setClosing(false);
    setCmdOpen(true);
  }, [journey]);
  useEffect(() => {
    window.addEventListener("recon:open-shell", open);
    return () => window.removeEventListener("recon:open-shell", open);
  }, [open]);

  useVimKeys((key) => {
    if (key === ":" || key === "/") {
      open();
      return true;
    }
    const targetWindow = pages.find((w) => w.key === key);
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
    const trigger = origin.current;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    if (
      window.matchMedia("(pointer: coarse)").matches ||
      !dialogRef.current?.contains(document.activeElement)
    ) {
      dialogRef.current
        ?.querySelector<HTMLElement>(
          window.matchMedia("(pointer: coarse)").matches ? "button" : "input, button",
        )
        ?.focus();
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return;
      if (e.key === "Escape") {
        e.preventDefault();
        dismiss();
        return;
      }
      if (!e.ctrlKey && !e.altKey && !e.metaKey && !e.repeat && !(e.target instanceof HTMLInputElement)) {
        const page = pages.find(page => page.key === e.key);
        if (page) {
          e.preventDefault();
          dialogRef.current?.querySelector<HTMLAnchorElement>(`nav a[aria-keyshortcuts="${page.key}"]`)?.click();
          return;
        }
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

    window.addEventListener("popstate", dismiss);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("popstate", dismiss);
      document.removeEventListener("keydown", onKey);
      root.style.overflow = overflow;
      if (trigger?.getClientRects().length && (document.activeElement === document.body || document.activeElement?.closest(".shell-overlay"))) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [cmdOpen]);

  return (
    <div className={journey ? undefined : "inside"}>
      <a
        inert={cmdOpen}
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-0 focus:z-[200] focus:bg-recon-amber focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:text-[#090B0E]"
      >
        {t("skipToContent")}
      </a>

      <Bar journey={journey} inert={cmdOpen} trigger={cmdBtnRef} open={open} />
      <main inert={cmdOpen} id="main" tabIndex={-1}>
        <span id="top" />
        {children}
      </main>
      {!journey && <footer className="colophon" inert={cmdOpen}>
        <Link href="/" prefetch={false}>MORN1NGST4R</Link>
        <a href="#main">{isId ? "Kembali ke atas" : "Back to top"} ↑</a>
        <Link href={path === "/contact" ? "/projects" : "/contact"} prefetch={false}>{path === "/contact" ? (isId ? "Karya" : "Work") : (isId ? "Kontak" : "Contact")} ↗</Link>
      </footer>}
      {(cmdOpen || closing) && (
        <div
          inert={!cmdOpen}
          className="shell-overlay"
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
            className="command-pane"
          >
            <div className="command-heading">
              <h2>Terminal</h2>
              <span>~{path}{section && section !== "home" && "#" + section}</span>
              <button type="button" onClick={dismiss} aria-keyshortcuts="Escape">
                <span className="sr-only">{isId ? "Tutup terminal " : "Close terminal "}</span>
                <kbd className="hidden sm:inline">Esc</kbd> <span aria-hidden="true">×</span>
              </button>
            </div>
            <nav aria-label={t("menuLabel")}>
              {pages.map((win) => (
                <Link
                  key={win.href}
                  href={win.href} prefetch={false}
                  onNavigate={event => {
                    dismiss();
                    if (win.href === "/" && returnToOpening()) event.preventDefault();
                  }}
                  aria-current={isCurrent(path, win.href) ? "page" : undefined}
                  aria-keyshortcuts={win.key}
                  title={isId ? "Pintasan " + win.key : "Shortcut " + win.key}
                >
                  {isId ? win.id : win.en}
                </Link>
              ))}
            </nav>
            <TerminalShell
              compact
              autoFocus
              section={section}
              onNavigate={dismiss}
            />
          </div>
        </div>
      )}
    </div>
  );
}
