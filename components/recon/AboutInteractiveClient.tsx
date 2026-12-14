"use client";

import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "@/i18n/routing";

gsap.registerPlugin(ScrollTrigger);

interface SkillNode {
  id: string;
  label: string;
  category: string;
  targets: string[];
}

interface ArtifactNode {
  id: string;
  label: string;
  href: string;
}

const ARTIFACTS: ArtifactNode[] = [
  { id: "bmkg", label: "BMKG CSIRT", href: "/projects#security" },
  { id: "creed", label: "CREED CLI", href: "/projects#creed" },
  { id: "riffkernel", label: "RiffKernel", href: "/projects#riffkernel" },
  { id: "posestrip", label: "PoseStrip", href: "/projects#posestrip" },
  { id: "dinsos", label: "Dinsos System", href: "/projects#dinsos-kubu-raya" },
  { id: "invoicing", label: "Invoicing SaaS", href: "/projects#o7ong-invoicing" },
];

const SKILLS: SkillNode[] = [
  { id: "sec", label: "Web Security", category: "Security", targets: ["bmkg", "creed"] },
  { id: "rust", label: "Rust / WASM", category: "Systems", targets: ["creed", "riffkernel"] },
  { id: "ts", label: "TypeScript", category: "Full-Stack", targets: ["dinsos", "invoicing"] },
  { id: "next", label: "Next.js / React", category: "Frontend", targets: ["posestrip", "dinsos", "invoicing"] },
  { id: "pg", label: "PostgreSQL / Prisma", category: "Data", targets: ["invoicing"] },
  { id: "audio", label: "Web Audio API", category: "Audio DSP", targets: ["riffkernel"] },
];

/**
 * Interactive SVG Capability-to-Artifact Constellation + Scroll-Linked Timeline Choreographer.
 * Selecting any skill draws glowing Phosphor Amber Bézier signal paths directly to the verified
 * projects/evidence that demonstrate it, while GSAP ScrollTrigger scrubs the About timeline spine.
 */
export default function AboutInteractiveClient({
  isId,
  resumeLabel,
}: {
  isId: boolean;
  resumeLabel: string;
}) {
  const [selectedSkillId, setSelectedSkillId] = useState<string>("rust");
  const activeSkill = SKILLS.find((s) => s.id === selectedSkillId) ?? SKILLS[0];

  // Scroll-linked GSAP animation for the About verified timeline items
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>("#about-timeline ~ ol > li");
      items.forEach((li, idx) => {
        gsap.fromTo(
          li,
          { x: 26 + idx * 10, scale: 0.98 },
          {
            x: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: li,
              start: "top 90%",
              end: "top 52%",
              scrub: 0.5,
            },
          },
        );
      });
    });
    return () => ctx.revert();
  }, []);

  const rowH = 40;
  const svgH = Math.max(SKILLS.length, ARTIFACTS.length) * rowH;

  return (
    <aside
      id="skills"
      aria-labelledby="about-stack"
      className="space-y-6 border-t border-recon-border pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
    >
      <div>
        <h2 id="about-stack" className="man-section-title">
          {isId ? "Konstelasi Keahlian → Artefak" : "Capability Constellation"}
        </h2>
        <p className="mt-2 font-mono text-[11px] text-recon-muted">
          {isId
            ? "Pilih keahlian untuk melihat proyek terkait."
            : "Pick a discipline to trace where it actually shipped."}
        </p>
      </div>

      {/* Interactive SVG Connection Matrix — borderless directly on obsidian, mobile-safe widths */}
      <div className="border-y border-recon-border py-5">
        <div className="grid grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)] items-center gap-1 sm:grid-cols-[minmax(0,1fr)_52px_minmax(0,1fr)]">
          {/* Left column: Skills */}
          <div className="flex flex-col justify-between gap-1.5">
            {SKILLS.map((skill) => {
              const active = skill.id === selectedSkillId;
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => setSelectedSkillId(skill.id)}
                  aria-pressed={active}
                  className={`flex h-[34px] w-full cursor-pointer items-center justify-between border px-2 font-mono text-[11px] text-left transition-colors ${
                    active
                      ? "border-recon-amber bg-recon-elevated font-semibold text-recon-amber"
                      : "border-recon-border bg-recon-bg text-recon-body hover:border-recon-muted hover:text-recon-fg"
                  }`}
                >
                  <span className="truncate">{skill.label}</span>
                  <span
                    aria-hidden="true"
                    className={`size-1.5 shrink-0 ${active ? "bg-recon-amber" : "bg-recon-border"}`}
                  />
                </button>
              );
            })}
          </div>

          {/* Center: Dynamic Bézier Signal Paths */}
          <svg
            viewBox={`0 0 52 ${svgH}`}
            aria-hidden="true"
            className="h-full w-full overflow-visible"
            style={{ height: `${svgH}px` }}
          >
            {SKILLS.map((skill, sIdx) => {
              const y1 = sIdx * rowH + rowH * 0.5;
              const isSkillActive = skill.id === selectedSkillId;
              return skill.targets.map((targetId) => {
                const aIdx = ARTIFACTS.findIndex((a) => a.id === targetId);
                if (aIdx < 0) return null;
                const y2 = aIdx * rowH + rowH * 0.5;
                const d = `M 0 ${y1} C 26 ${y1}, 26 ${y2}, 52 ${y2}`;
                return (
                  <path
                    key={`${skill.id}-${targetId}`}
                    d={d}
                    fill="none"
                    stroke={isSkillActive ? "#F5A623" : "#232832"}
                    strokeWidth={isSkillActive ? 2 : 1}
                    strokeOpacity={isSkillActive ? 0.95 : 0.45}
                    className="transition-all duration-300"
                  />
                );
              });
            })}
          </svg>

          {/* Right column: Linked Verified Artifacts */}
          <div className="flex flex-col justify-between gap-1.5">
            {ARTIFACTS.map((art) => {
              const linked = activeSkill.targets.includes(art.id);
              return (
                <Link
                  key={art.id}
                  href={art.href}
                  className={`flex h-[34px] items-center justify-between border px-2 font-mono text-[11px] transition-colors ${
                    linked
                      ? "border-recon-amber/80 bg-recon-elevated text-recon-fg hover:text-recon-amber"
                      : "border-recon-border/60 bg-recon-bg/70 text-recon-muted hover:text-recon-body"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`size-1.5 shrink-0 ${linked ? "bg-recon-amber" : "bg-recon-border"}`}
                  />
                  <span className="truncate pl-1.5">{art.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <p aria-live="polite" className="mt-3 border-t border-recon-border pt-2.5 font-mono text-[11px] text-recon-muted">
          <span className="text-recon-amber">{activeSkill.label}</span> →{" "}
          {activeSkill.targets
            .map((id) => ARTIFACTS.find((a) => a.id === id)?.label)
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      <div className="pt-2">
        <Link href="/resume" className="recon-btn-primary">
          {resumeLabel}
        </Link>
      </div>
    </aside>
  );
}
