"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/routing";

const ARTIFACTS = {
  bmkg: { label: "BMKG CSIRT", href: "/projects#security" },
  creed: { label: "CREED CLI", href: "/projects#project-info-creed" },
  riffkernel: { label: "RiffKernel", href: "/projects#project-info-riffkernel" },
  posestrip: { label: "PoseStrip", href: "/projects#project-info-posestrip" },
  dinsos: { label: "Dinsos Kubu Raya", href: "/projects#project-info-dinsos-kubu-raya" },
  invoicing: { label: "o7ong", href: "/projects#project-info-o7ong-invoicing" },
};

interface SkillNode {
  id: string;
  label: string;
  targets: [project: keyof typeof ARTIFACTS, idText: string, enText: string][];
}

const SKILLS: SkillNode[] = [
  { id: "sec", label: "Web Security", targets: [
    ["bmkg", "Sertifikat apresiasi atas laporan celah", "Certificate for reporting a vulnerability"],
    ["creed", "Pencarian kredensial di riwayat commit", "Finding exposed credentials in commit history"],
  ] },
  { id: "rust", label: "Rust / WASM", targets: [
    ["creed", "Pemeriksaan repositori dengan CLI Rust", "Scanning repositories with a Rust CLI"],
    ["riffkernel", "Efek gitar dari Rust ke WebAssembly", "Guitar effects compiled from Rust to WebAssembly"],
  ] },
  { id: "ts", label: "TypeScript", targets: [
    ["posestrip", "Urutan foto dari kamera dan perangkat", "Ordering photos from the camera and device"],
    ["dinsos", "Pelacakan status surat", "Tracking document status"],
    ["invoicing", "Konfirmasi pembayaran Midtrans", "Midtrans payment confirmations"],
  ] },
  { id: "next", label: "Next.js / React", targets: [
    ["posestrip", "Layar kamera dan pemilih bingkai", "Camera screen and frame picker"],
    ["dinsos", "Dasbor arsip dan log aktivitas", "Archive dashboard and activity log"],
    ["invoicing", "Formulir dan dasbor tagihan", "Invoice form and dashboard"],
  ] },
  { id: "pg", label: "PostgreSQL", targets: [
    ["invoicing", "Skema tagihan dan status pembayaran", "Invoice schema and payment status"],
  ] },
  { id: "audio", label: "Web Audio API", targets: [
    ["riffkernel", "Dengarkan satu nada dengan dan tanpa efek", "Hear the same note with and without effects"],
  ] },
];

export default function AboutInteractiveClient({ isId }: { isId: boolean }) {
  const [selected, setSelected] = useState(SKILLS[1]);

  useEffect(() => {
    const restore = () => {
      setSelected(SKILLS.find(skill => "#skill-" + skill.id === window.location.hash) ?? SKILLS[1]);
    };
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, []);

  function selectSkill(skill: SkillNode) {
    window.history.replaceState(window.history.state, "", "#skill-" + skill.id);
    setSelected(skill);
  }

  const skillLabel = (skill: SkillNode) => isId && skill.id === "sec" ? "Keamanan web" : skill.label;

  return (
    <aside id="skills" aria-labelledby="about-stack">
      <h2 id="about-stack">{isId ? "Proyek berdasarkan keahlian" : "Projects by skill"}</h2>
      <div role="group" aria-labelledby="about-stack">
        {SKILLS.map(skill => (
          <button key={skill.id} id={"skill-" + skill.id} type="button" aria-pressed={selected === skill} aria-controls="skill-projects" onClick={() => selectSkill(skill)}>
            {skillLabel(skill)}
          </button>
        ))}
      </div>
      <nav id="skill-projects" aria-live="polite" aria-atomic="true" aria-label={skillLabel(selected)}>
        {selected.targets.map(([project, idText, enText]) => (
          <Link key={project} href={ARTIFACTS[project].href} onNavigate={() => selectSkill(selected)}>
            <span>{ARTIFACTS[project].label}</span>
            <span>{isId ? idText : enText}</span>
            <span aria-hidden="true">↗</span>
          </Link>
        ))}
      </nav>
      <noscript>
        <nav aria-label={isId ? "Semua proyek" : "All projects"}>
          {Object.values(ARTIFACTS).map(item => (
            <a key={item.href} href={`/${isId ? "id" : "en"}${item.href}`}>{item.label} ↗</a>
          ))}
        </nav>
      </noscript>
    </aside>
  );
}
