"use client";

import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { trackSections } from "@/components/afterimage/sections";

export default function ResumeSectionNav({
  isId,
  downloadLabel,
}: {
  isId: boolean;
  downloadLabel: string;
}) {
  const nav = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState("");
  useEffect(() => {
    const article = nav.current!.closest("article")!;
    const sections = Array.from(article.querySelectorAll<HTMLElement>(".cv-record section[id]"));
    return trackSections(article, sections, setCurrent);
  }, []);
  const links = [
    { href: "#cv-profile", label: isId ? "Profil" : "Profile" },
    { href: "#cv-experience", label: isId ? "Pengalaman" : "Experience" },
    { href: "#cv-projects", label: isId ? "Proyek" : "Projects" },
    { href: "#cv-education", label: isId ? "Pendidikan" : "Education" },
  ];

  return (
    <nav ref={nav} aria-label={isId ? "Navigasi bagian CV" : "Resume sections"}>
      {links.map(item => <a key={item.href} href={item.href}
        aria-current={item.href === "#" + current ? "location" : undefined}>{item.label}</a>)}
      <a href="/CV.pdf" download="Adibayu_Luthfiansyah_Resume.pdf">
        <Download aria-hidden="true" size={18} />{downloadLabel}
      </a>
    </nav>
  );
}
