"use client";

import { useState } from "react";
import { Link, usePathname } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import FileIcon from "./FileIcon";

const projectFiles = [
  { name: "ecommerce-platform.ts", href: "/projects#project-1" },
  { name: "dinsos-management.tsx", href: "/projects#project-2" },
  { name: "invoicing-saas.tsx", href: "/projects#project-3" },
  { name: "cangkir-tech.md", href: "/projects#project-4" },
  { name: "physicshub-contrib.md", href: "/projects#project-5" },
];

const certificateFiles = [{ name: "CSIRT-BMKG.pdf", href: "/CSIRT-BMKG.pdf" }];

export default function FileTreePanel({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations("ide.tree");
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const q = query.trim().toLowerCase();
  const match = (name: string) => !q || name.toLowerCase().includes(q);
  const isOpen = (dir: string) => Boolean(q) || !collapsed.has(dir);

  const toggle = (dir: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(dir)) next.delete(dir);
      else next.add(dir);
      return next;
    });

  const row =
    "flex items-center gap-2 px-4 py-1 min-h-11 lg:min-h-8 font-mono text-xs transition-colors";
  const leaf = `${row} pl-8 pr-3 text-on-surface-variant hover:bg-surface-container hover:text-on-surface`;

  const projectsVisible = projectFiles.filter((f) => match(f.name));
  const showProjectsDir = match("projects/") || projectsVisible.length > 0;
  const certificatesVisible = certificateFiles.filter((f) => match(f.name));
  const showCertificatesDir = match("certificates/") || certificatesVisible.length > 0;
  const showBlog = match("blog/") || match("index");
  const showAbout = match("about.md");
  const showExp = match("experience.json");
  const showSkills = match("skills.ts");
  const showContact = match("contact.tsx");
  const showResume = match("resume.pdf");
  const empty =
    !showProjectsDir &&
    !showCertificatesDir &&
    !showBlog &&
    !showAbout &&
    !showExp &&
    !showSkills &&
    !showContact &&
    !showResume;

  const dirBtn = (dir: string, label: string, open: boolean) => (
    <button
      onClick={() => toggle(dir)}
      aria-expanded={open}
      disabled={Boolean(q)}
      className={`${row} pl-8 pr-space-md w-full text-left text-on-surface enabled:hover:bg-surface-container-high enabled:cursor-pointer`}
    >
      <span aria-hidden="true" className="material-symbols-outlined text-[14px] text-primary">
        {open ? "expand_more" : "chevron_right"}
      </span>
      <FileIcon filename="dir/" open={open} icon="folder" />
      <span className="text-secondary">{label}</span>
    </button>
  );

  const aboutActive = pathname === "/about";

  return (
    <div className="flex flex-col border-t border-border pb-4">
      <div className="flex items-center justify-between px-5 py-2">
        <div className="flex items-center gap-space-xs">
          <span aria-hidden="true" className="material-symbols-outlined text-secondary text-[16px]">
            account_tree
          </span>
          <span className="font-mono text-xs text-outline">
            {t("title")}
          </span>
        </div>
        <button
          onClick={() =>
            setCollapsed(new Set(collapsed.size > 0 ? [] : ["projects", "certificates", "blog"]))
          }
          aria-label={collapsed.size > 0 ? t("expandAll") : t("collapseAll")}
          disabled={Boolean(q)}
          title={collapsed.size > 0 ? t("expandAll") : t("collapseAll")}
          className="min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 lg:w-6 lg:h-6 flex items-center justify-center text-outline hover:text-on-surface transition-colors"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[14px]">
            {collapsed.size > 0 ? "unfold_more" : "unfold_less"}
          </span>
        </button>
      </div>

      <div className="px-3 pb-2">
        <div className="flex items-center gap-2 border border-border bg-surface px-2 focus-within:border-primary">
          <span aria-hidden="true" className="material-symbols-outlined text-primary text-[14px]">
            search
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("filterPlaceholder")}
            aria-label={t("filterPlaceholder")}
            type="text"
            className="min-h-11 min-w-0 flex-1 bg-transparent font-mono text-base text-on-surface placeholder:text-outline focus:outline-none lg:min-h-8 lg:text-xs"
          />
        </div>
      </div>

      <div className="flex flex-col py-space-xs">
        <div className={`${row} px-space-md text-primary`}>
          <span aria-hidden="true" className="material-symbols-outlined text-[14px] text-secondary">
            expand_more
          </span>
          <FileIcon filename="root/" open icon="folder_open" />
          <span className="font-bold">{t("root")}</span>
        </div>

        {showProjectsDir && (
          <>
            {dirBtn("projects", t("projects"), isOpen("projects"))}
            {isOpen("projects") &&
              projectsVisible.map((f) => (
                <Link key={f.name} href={f.href} onClick={onNavigate} prefetch={false} className={leaf}>
                  <FileIcon filename={f.name} />
                  <span className="min-w-0 wrap-anywhere">{f.name}</span>
                </Link>
              ))}
          </>
        )}

        {showCertificatesDir && (
          <>
            {dirBtn("certificates", t("certificates"), isOpen("certificates"))}
            {isOpen("certificates") &&
              certificatesVisible.map((f) => (
                <a
                  key={f.name}
                  href={f.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onNavigate}
                  className={leaf}
                >
                  <FileIcon filename={f.name} />
                  <span>{f.name}</span>
                </a>
              ))}
          </>
        )}

        {showBlog && (
          <>
            {dirBtn("blog", t("blog"), isOpen("blog"))}
            {isOpen("blog") && (
              <Link href="/blog" onClick={onNavigate} className={leaf}>
                <FileIcon filename="index.md" />
                <span>{t("blogIndex")}</span>
              </Link>
            )}
          </>
        )}

        {showAbout && (
          <Link
            href="/about"
            onClick={onNavigate}
            aria-current={aboutActive ? "page" : undefined}
            className={`${row} pl-8 pr-space-md ${
              aboutActive
                ? "bg-surface-container text-primary font-bold"
                : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
            }`}
          >
            <FileIcon filename="about.md" />
            <span className={aboutActive ? "text-primary-fixed" : undefined}>{t("about")}</span>
            {aboutActive && (
              <span className="font-label-sm text-label-sm text-primary ml-auto">
                {t("active")}
              </span>
            )}
          </Link>
        )}
        {showExp && (
          <Link href="/resume" onClick={onNavigate} className={`${leaf} pl-8`}>
            <FileIcon filename="experience.json" />
            <span>{t("experience")}</span>
          </Link>
        )}
        {showSkills && (
          <Link href="/about#skills" onClick={onNavigate} className={`${leaf} pl-8`}>
            <FileIcon filename="skills.ts" />
            <span>{t("skills")}</span>
          </Link>
        )}
        {showContact && (
          <Link href="/contact" onClick={onNavigate} className={`${leaf} pl-8`}>
            <FileIcon filename="contact.tsx" />
            <span>{t("contact")}</span>
          </Link>
        )}
        {showResume && (
          <Link href="/resume" onClick={onNavigate} className={`${leaf} pl-8`}>
            <FileIcon filename="resume.pdf" />
            <span>{t("resume")}</span>
          </Link>
        )}
        {empty && (
          <p role="status" className={`${row} pl-8 text-outline`}>
            {t("noMatch")}
          </p>
        )}
      </div>

    </div>
  );
}
