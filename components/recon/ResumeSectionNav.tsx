import { Download } from "lucide-react";

export default function ResumeSectionNav({
  isId,
  downloadLabel,
}: {
  isId: boolean;
  downloadLabel: string;
}) {
  const links = [
    { href: "#cv-profile", label: isId ? "Profil" : "Profile" },
    { href: "#cv-experience", label: isId ? "Pengalaman" : "Experience" },
    { href: "#cv-projects", label: isId ? "Proyek" : "Projects" },
    { href: "#cv-education", label: isId ? "Pendidikan" : "Education" },
  ];

  return (
    <nav aria-label={isId ? "Navigasi bagian CV" : "Resume sections"}>
      {links.map(item => <a key={item.href} href={item.href}>{item.label}</a>)}
      <a href="/CV.pdf" download="Adibayu_Luthfiansyah_Resume.pdf">
        <Download aria-hidden="true" size={18} />{downloadLabel}
      </a>
    </nav>
  );
}
