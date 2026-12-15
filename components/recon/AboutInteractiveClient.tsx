"use client";

import { useState } from "react";
import { Link } from "@/i18n/routing";

interface SkillNode {
  id: string;
  label: string;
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
  { id: "dinsos", label: "Dinsos Kubu Raya", href: "/projects#dinsos-kubu-raya" },
  { id: "invoicing", label: "Invoicing SaaS", href: "/projects#o7ong-invoicing" },
];

const SKILLS: SkillNode[] = [
  { id: "sec", label: "Web Security", targets: ["bmkg", "creed"] },
  { id: "rust", label: "Rust / WASM", targets: ["creed", "riffkernel"] },
  { id: "ts", label: "TypeScript", targets: ["dinsos", "invoicing"] },
  { id: "next", label: "Next.js / React", targets: ["posestrip", "dinsos", "invoicing"] },
  { id: "pg", label: "PostgreSQL / Prisma", targets: ["invoicing"] },
  { id: "audio", label: "Web Audio API", targets: ["riffkernel"] },
];

export default function AboutInteractiveClient({ isId }: { isId: boolean }) {
  const [selected, setSelected] = useState(SKILLS[1]);

  return (
    <aside id="skills" aria-labelledby="about-stack">
      <h2 id="about-stack">{isId ? "Proyek berdasarkan keahlian" : "Projects by skill"}</h2>
      <div>
        {SKILLS.map(skill => (
          <button key={skill.id} type="button" aria-pressed={selected === skill} onClick={() => setSelected(skill)}>
            {isId && skill.id === "sec" ? "Keamanan web" : skill.label}
          </button>
        ))}
      </div>
      <nav aria-live="polite" aria-label={selected.label}>
        {ARTIFACTS.filter(item => selected.targets.includes(item.id)).map(item => (
          <Link key={item.id} href={item.href}>{isId && item.id === "invoicing" ? "Aplikasi tagihan" : item.label} ↗</Link>
        ))}
      </nav>
    </aside>
  );
}
