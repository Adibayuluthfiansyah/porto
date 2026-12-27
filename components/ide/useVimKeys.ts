"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [aria-modal="true"]';
const ACTIVATABLE_SELECTOR =
  'a[href], button, summary, [role="button"], [role="link"], [role="option"]';

export function useVimKeys(handler: (key: string) => boolean) {
  const ref = useRef(handler);

  useEffect(() => {
    ref.current = handler;
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelector("dialog[open]")) return;
      const target = e.target;
      if (target instanceof HTMLElement) {
        if (target.isContentEditable || target.closest(INTERACTIVE_SELECTOR)) return;
        // Never hijack Enter/Space when focus is on a native link, button, or interactive control
        const lower = e.key.toLowerCase();
        if ((lower === "enter" || lower === " ") && target.closest(ACTIVATABLE_SELECTOR)) {
          return;
        }
      }
      if (ref.current(e.key.toLowerCase())) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
