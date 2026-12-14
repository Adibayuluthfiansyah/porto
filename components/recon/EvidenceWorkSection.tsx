"use client";

import { useRef, useState } from "react";
import { Link } from "@/i18n/routing";
import { useVimKeys } from "@/components/ide/useVimKeys";
import type { HomeProjectItem } from "@/components/ide/HomeProjectsPane";

interface EvidenceWorkSectionProps {
  projects: HomeProjectItem[];
  isId: boolean;
}

export default function EvidenceWorkSection({
  projects,
  isId,
}: EvidenceWorkSectionProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = projects[selectedIndex] ?? projects[0];

  useVimKeys((key) => {
    if (key === "j") {
      const next = (selectedIndex + 1) % projects.length;
      setSelectedIndex(next);
      optionRefs.current[next]?.focus({ preventScroll: true });
      return true;
    }
    if (key === "k") {
      const prev = (selectedIndex - 1 + projects.length) % projects.length;
      setSelectedIndex(prev);
      optionRefs.current[prev]?.focus({ preventScroll: true });
      return true;
    }
    return false;
  });

  if (!active) return null;

  return (
    <section
      id="evidence"
      aria-labelledby="evidence-heading"
      className="scroll-mt-20 border-b border-recon-border bg-recon-bg py-14 sm:py-20"
    >
      <div className="site-container space-y-14">
        {/* Band 1: Separated Verified Security Evidence Plate (BMKG CSIRT) — borderless editorial plate */}
        <div
          data-scrub="evidence-plate"
          className="border-t border-recon-border pt-8"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <span className="text-recon-muted">
              <span className="text-recon-amber">03</span> · {isId ? "BUKTI KEAMANAN" : "SECURITY RESEARCH EVIDENCE"}
            </span>
            <span className="text-recon-ok">
              {isId
                ? "[OK] Pengungkapan bertanggung jawab · Diapresiasi"
                : "[OK] Responsible disclosure · Acknowledged"}
            </span>
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-4">
              <div className="relative aspect-[16/11] w-full overflow-hidden bg-recon-surface/50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/csirt-bmkg.webp"
                  alt={
                    isId
                      ? "Sertifikat Apresiasi dari BMKG untuk Adibayu Luthfiansyah Setyawan"
                      : "Certificate of Appreciation from BMKG awarded to Adibayu Luthfiansyah Setyawan"
                  }
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>

            <div className="space-y-3 lg:col-span-8">
              <h2 id="evidence-heading" className="section-heading text-recon-fg">
                {isId
                  ? "Sertifikat Apresiasi CSIRT BMKG"
                  : "BMKG CSIRT Certificate of Appreciation"}
              </h2>
              <p className="max-w-[58ch] text-base leading-relaxed text-recon-body">
                {isId
                  ? "Tim CSIRT BMKG memberikan sertifikat ini setelah saya melaporkan celah keamanan secara bertanggung jawab. Detail teknisnya tetap tertutup, sementara sertifikat aslinya bisa dibuka di bawah."
                  : "BMKG's Computer Security Incident Response Team awarded this certificate after a responsible vulnerability report. Technical details stay off the public record, and the signed certificate is open below."}
              </p>
              <div className="pt-2">
                <a
                  href="/CSIRT-BMKG.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="recon-btn-primary"
                >
                  {isId ? "Buka sertifikat PDF" : "Open original PDF"}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Band 2: Exhibition Index */}
        <div>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-recon-border pb-4">
            <div>
              <h2 className="section-heading text-recon-fg">
                {isId ? "Arsip Karya" : "Field Archive"}
              </h2>
            </div>
            <div className="flex items-center gap-4 font-mono text-xs">
              <span className="hidden text-recon-muted md:inline">
                {isId ? "j / k untuk berpindah" : "j / k to step"}
              </span>
              <Link href="/projects" className="terminal-link">
                {isId ? "Buka semua proyek" : "Open full exhibition"}
              </Link>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left 5 cols: Scannable Keyboard Index */}
            <ul
              role="listbox"
              aria-label={isId ? "Daftar karya pilihan" : "Selected engineering work"}
              className="min-w-0 divide-y divide-recon-border border-y border-recon-border lg:col-span-5"
            >
              {projects.map((project, index) => {
                const isSelected = index === selectedIndex;
                return (
                  <li key={project.id} role="none">
                    <button
                      ref={(el) => {
                        optionRefs.current[index] = el;
                      }}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => setSelectedIndex(index)}
                      className={`flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors ${
                        isSelected
                          ? "bg-recon-elevated text-recon-fg"
                          : "text-recon-body hover:bg-recon-surface hover:text-recon-fg"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`font-mono text-xs tabular-nums ${
                            isSelected ? "font-bold text-recon-amber" : "text-recon-muted"
                          }`}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-display text-base font-medium">
                            {project.title}
                          </span>
                          <span className="block truncate font-mono text-[11px] text-recon-muted">
                            {project.type}
                          </span>
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`font-mono text-xs ${
                          isSelected ? "text-recon-amber" : "text-transparent"
                        }`}
                      >
                        &gt;
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Right 7 cols: Open Contextual Media Stage (no nested card box) */}
            <div
              key={active.id}
              className="recon-shutter min-w-0 space-y-5 lg:col-span-7 lg:border-l lg:border-recon-border lg:pl-8"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0c0f14] p-2.5 ring-1 ring-inset ring-white/[0.06] sm:p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={active.image}
                  alt={active.title}
                  loading="eager"
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl font-medium tracking-tight text-recon-fg">
                    {active.title}
                  </h3>
                  <span className="font-mono text-xs text-recon-amber">{active.type}</span>
                </div>
                <p className="max-w-[58ch] text-base leading-relaxed text-recon-body">
                  {active.description}
                </p>
                <p className="font-mono text-xs text-recon-muted">
                  {active.techStack.join("  ·  ")}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Link href={`/projects#${active.slug}`} className="recon-btn-primary">
                    {isId ? "Buka pameran proyek" : "Inspect project"}
                  </Link>
                  <a
                    href={active.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="terminal-link"
                  >
                    {active.externalLabel}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
