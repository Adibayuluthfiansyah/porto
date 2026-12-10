"use client";

import { useRef } from "react";
import { Link } from "@/i18n/routing";
import { useVimKeys } from "./useVimKeys";

interface Shortcut {
  href: string;
  label: string;
  key: string;
}

export default function DashboardShortcuts({
  items,
  label,
}: {
  items: Shortcut[];
  label: string;
}) {
  const selected = useRef(0);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);

  useVimKeys((key) => {
    if (key === "j" || key === "k" || key === "arrowdown" || key === "arrowup") {
      const step = key === "j" || key === "arrowdown" ? 1 : -1;
      const next = (selected.current + step + items.length) % items.length;
      links.current[next]?.focus();
      return true;
    }

    const shortcut = items.findIndex((item) => item.key === key);
    if (shortcut < 0) return false;

    links.current[shortcut]?.focus();
    links.current[shortcut]?.click();
    return true;
  });

  return (
    <nav aria-label={label} className="grid gap-x-6 sm:grid-cols-2">
      {items.map((item, index) => (
        <Link
          key={item.key}
          ref={(element) => { links.current[index] = element; }}
          href={item.href}
          onFocus={() => { selected.current = index; }}
          aria-keyshortcuts={item.key}
          className="flex min-h-11 min-w-0 items-center gap-3 border-b border-border px-1 py-2 font-mono text-sm text-on-surface transition-colors hover:text-primary focus-visible:-outline-offset-2"
        >
          <kbd aria-hidden="true" className="shrink-0 text-xs text-outline">[{item.key}]</kbd>
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
