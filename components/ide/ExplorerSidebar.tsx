"use client";

import { Link, usePathname } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import FileIcon from "./FileIcon";

const items = [
  { href: "/" as const, label: "dashboard", icon: "terminal" },
  { href: "/about" as const, label: "about", icon: "description" },
  { href: "/projects" as const, label: "projects", icon: "folder" },
  { href: "/blog" as const, label: "writing", icon: "markdown" },
  { href: "/resume" as const, label: "resume", icon: "picture_as_pdf" },
];

export default function ExplorerNav({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations("ide.explorer");
  const pathname = usePathname();
  const labels: Record<string, string> = {
    dashboard: t("dashboard"),
    about: t("about"),
    projects: t("projects"),
    writing: t("writing"),
    resume: t("resume"),
  };

  return (
    <div className="px-3 py-4">
      <p className="px-2 pb-2 font-mono text-xs text-outline">{t("title")}</p>
      <nav aria-label={t("title")} className="flex flex-col gap-1">
        {items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-11 items-center gap-2 border-l-2 px-2 font-mono text-xs transition-colors lg:min-h-9 ${
                isActive
                  ? "border-primary bg-accent font-medium text-primary [&_.material-symbols-outlined]:text-primary"
                  : "border-transparent text-on-surface-variant hover:bg-surface-container hover:text-on-surface [&_.material-symbols-outlined]:text-outline"
              }`}
            >
              <FileIcon
                filename={item.label === "projects" ? "projects/" : `${item.label}.md`}
                icon={item.icon}
              />
              <span>{labels[item.label]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
