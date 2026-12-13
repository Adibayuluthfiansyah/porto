"use client";

import { useState } from "react";
import Image from "next/image";
import { Link, useRouter } from "@/i18n/routing";
import { useVimKeys } from "./useVimKeys";

export interface HomeProjectItem {
  id: string;
  slug: string;
  title: string;
  type: string;
  description: string;
  techStack: string[];
  image: string;
  externalUrl: string;
  externalLabel: string;
}

export default function HomeProjectsPane({
  projects,
  viewAllLabel,
  openDetailsLabel,
  visitExternalLabel,
  hintLabel,
}: {
  projects: HomeProjectItem[];
  viewAllLabel: string;
  openDetailsLabel: string;
  visitExternalLabel: string;
  hintLabel: string;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();
  const active = projects[selectedIndex] ?? projects[0];

  useVimKeys((key) => {
    if (key === "j" || key === "arrowdown") {
      setSelectedIndex((prev) => (prev + 1) % projects.length);
      return true;
    }
    if (key === "k" || key === "arrowup") {
      setSelectedIndex((prev) => (prev - 1 + projects.length) % projects.length);
      return true;
    }
    if (key === "enter" && active) {
      router.push(`/projects#${active.id}`);
      return true;
    }
    return false;
  });

  if (!active) return null;

  return (
    <section aria-labelledby="home-projects-heading" className="tui-pane">
      <div className="tui-pane-header">
        <div className="flex min-w-0 items-center gap-2">
          <span className="tui-pane-index">[3]</span>
          <h2 id="home-projects-heading" className="truncate font-semibold text-on-surface">
            ls ~/projects
          </h2>
          <span className="hidden text-outline sm:inline">({hintLabel})</span>
        </div>
        <Link
          href="/projects"
          className="inline-flex min-h-11 shrink-0 items-center gap-1 px-1 text-secondary transition-colors hover:text-primary sm:min-h-8"
        >
          <span>{viewAllLabel}</span>
          <span aria-hidden="true">-&gt;</span>
        </Link>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        {/* Left: Lazygit-style selectable list */}
        <ul
          role="listbox"
          aria-label="Projects"
          className="divide-y divide-border/70 border-b border-border lg:border-r lg:border-b-0"
        >
          {projects.map((project, index) => {
            const isSelected = index === selectedIndex;
            return (
              <li key={project.id} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => setSelectedIndex(index)}
                  className={`flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left font-mono transition-colors ${
                    isSelected
                      ? "bg-accent text-on-surface"
                      : "text-on-surface-variant hover:bg-surface-container-high/60 hover:text-on-surface"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`w-3 shrink-0 font-bold ${isSelected ? "text-primary" : "text-transparent"}`}
                    >
                      &gt;
                    </span>
                    <span className="shrink-0 text-[11px] tabular-nums text-outline">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="truncate text-xs font-semibold sm:text-[13px]">
                      {project.slug}
                    </span>
                  </span>
                  <span className="hidden shrink-0 text-[11px] text-outline sm:inline">
                    {project.type}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Right: Instant live preview */}
        <div key={active.id} className="tui-fade flex min-w-0 flex-col justify-between gap-4 p-4 sm:p-5">
          <div className="space-y-3">
            <div className="relative aspect-[16/9] w-full overflow-hidden border border-border bg-surface">
              <Image
                src={active.image}
                alt={active.title}
                fill
                sizes="(min-width: 1024px) 46vw, 94vw"
                className="object-contain"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-mono text-base font-semibold text-on-surface sm:text-lg">
                  {active.title}
                </h3>
                <span className="font-mono text-[11px] text-primary">{active.type}</span>
              </div>
              <p className="line-clamp-3 font-sans text-sm leading-6 text-on-surface-variant">
                {active.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {active.techStack.slice(0, 5).map((tech) => (
                <span
                  key={tech}
                  className="border border-border bg-surface-container-high/50 px-2 py-0.5 font-mono text-[11px] text-on-surface-variant"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-border/70 pt-3 font-mono text-xs">
            <Link
              href={`/projects#${active.id}`}
              className="inline-flex min-h-10 items-center border border-primary bg-primary/10 px-3 text-primary transition-colors hover:bg-primary hover:text-on-primary"
            >
              {openDetailsLabel}
            </Link>
            <a
              href={active.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center border border-border px-3 text-secondary transition-colors hover:border-secondary hover:text-on-surface"
            >
              {visitExternalLabel}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
