"use client";

import { useState } from "react";
import { Download } from "lucide-react";

export default function ResumeSectionNav({
  isId,
  downloadLabel,
}: {
  isId: boolean;
  downloadLabel: string;
}) {
  const [downloaded, setDownloaded] = useState(false);

  const links = [
    { href: "#cv-profile", label: isId ? "Profil" : "Profile" },
    { href: "#cv-experience", label: isId ? "Pengalaman" : "Experience" },
    { href: "#cv-projects", label: isId ? "Proyek" : "Projects" },
    { href: "#cv-education", label: isId ? "Pendidikan" : "Education" },
  ];

  return (
    <div className="no-print mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-recon-border pb-4 font-mono text-xs">
      <nav
        aria-label={isId ? "Navigasi bagian CV" : "Resume sections"}
        className="flex flex-wrap items-center gap-5"
      >
        {links.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="text-recon-muted transition-colors hover:text-recon-amber"
          >
            {item.label}
          </a>
        ))}
      </nav>
      <a
        href="/CV.pdf"
        download="Adibayu_Luthfiansyah_Resume.pdf"
        onClick={() => {
          setDownloaded(true);
          setTimeout(() => setDownloaded(false), 2600);
        }}
        className="inline-flex min-h-9 items-center gap-2 bg-recon-amber px-3.5 font-semibold text-[#090B0E] transition-colors hover:bg-[#ffba49]"
      >
        <Download aria-hidden="true" size={14} />
        <span>
          {downloaded ? (isId ? "[OK] Mengunduh PDF" : "[OK] Downloading PDF") : downloadLabel}
        </span>
      </a>
    </div>
  );
}
