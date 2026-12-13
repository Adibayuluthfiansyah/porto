import {
  Download,
  Mail,
  MapPin,
  Github,
  Linkedin,
  Instagram,
} from "lucide-react";
import IdeShell from "@/components/ide/IdeShell";
import { setRequestLocale } from "next-intl/server";

export default async function Resume({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isId = locale === "id";

  const copy = {
    downloadPdf: isId ? "Unduh PDF" : "Download PDF",
    role: "Full-Stack Developer",
    profileTitle: isId ? "Profil" : "Profile",
    profileText: isId
      ? "Full-Stack Developer dari Pontianak yang terbiasa membangun aplikasi web untuk instansi pemerintah dan bisnis lokal. Saat ini fokus di pengembangan sistem web serta riset keamanan web (tercatat dalam apresiasi CSIRT BMKG)."
      : "Full-Stack Developer from Pontianak with hands-on experience shipping web software for government offices and local businesses. Currently focused on web systems and security research (acknowledged by CSIRT BMKG).",
    experienceTitle: isId ? "Pengalaman" : "Experience",
    projectsTitle: isId ? "Proyek Pilihan" : "Selected Projects",
    educationTitle: isId ? "Pendidikan" : "Education",
    availableFor: isId ? "Terbuka Untuk" : "Open To",
    fullTimeRoles: isId ? "Posisi full-time" : "Full-time roles",
    fullTimeDesc: isId
      ? "Full-Stack atau Backend Engineer"
      : "Full-Stack or Backend Engineer",
    freelanceProjects: isId ? "Proyek lepas" : "Direct freelance",
    freelanceDesc: isId
      ? "Pengembangan aplikasi web untuk tim produk dan bisnis"
      : "Web application builds for product teams and businesses",
    linksTitle: isId ? "Tautan" : "Links",
    techStackTitle: isId ? "Teknologi" : "Tech stack",
    toolsTitle: isId ? "Alat" : "Tools",
  };

  return (
    <IdeShell>
    <div className="workspace-page resume-page">
      <style>{`
        @page { size: A4; margin: 12mm 14mm; }
        @media print {
          header, footer, .no-print { display: none !important; }
          * {
            color: #121212 !important;
            background: transparent !important;
            box-shadow: none !important;
          }
          main#main,
          .resume-page,
          .resume-page .tui-pane > div {
            padding: 0 !important;
          }
          .resume-page { max-width: none; }
          .resume-page .workspace-heading {
            font-size: 26pt;
            line-height: 1.05;
          }
          .resume-page .tui-pane { border: 0; }
          .resume-page .resume-content {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 29%;
            gap: 1.25rem;
            margin-top: 1rem;
          }
          .resume-page section { break-inside: avoid; }
          .resume-page h2 { margin-bottom: 0.45rem; }
          .resume-page h3 { font-size: 12pt; }
          .resume-page p,
          .resume-page li { font-size: 9.5pt; line-height: 1.45; }
          .resume-page .resume-content > div > section + section { margin-top: 1rem; }
          .resume-page .resume-content a { min-height: 1.8em; }
          .resume-sidebar {
            padding: 0 0 0 0.8rem !important;
            border-top: 0;
            border-left: 1px solid #c3c3c3;
          }
          .resume-page .border-l { border-color: #c3c3c3; }
        }
      `}</style>
      <div className="mb-4 no-print">
        <p className="workspace-kicker">~ $ cat ~/resume.md</p>
      </div>
      <div className="tui-pane @container">
        <div className="no-print tui-pane-header flex-wrap py-2">
          <span>
            <span className="tui-pane-index">[CV]</span>{" "}
            <span className="text-on-surface-variant">~/resume.md</span>
          </span>
          <a
            href="/CV.pdf"
            download="Adibayu_Luthfiansyah_Resume.pdf"
            className="terminal-action"
          >
            <Download aria-hidden="true" size={14} />
            {copy.downloadPdf}
          </a>
        </div>

          <div className="border-b border-outline-variant px-5 py-4 sm:px-8 sm:py-8">
            <h1 className="workspace-heading max-w-[32ch] max-sm:text-[clamp(1.55rem,7vw,2.15rem)]">
              Adibayu Luthfiansyah Setyawan
            </h1>
            <p className="workspace-kicker mt-3">{copy.role}</p>
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-0 text-sm text-on-surface-variant">
                <a
                  href="mailto:adibayu@adibayuluthfiansyah.dev"
                  className="flex min-h-11 min-w-0 items-center gap-2 underline-offset-4 hover:underline"
                >
                  <Mail aria-hidden="true" size={16} className="shrink-0" />
                  <span className="wrap-anywhere">
                    adibayu@adibayuluthfiansyah.dev
                  </span>
                </a>
                <span className="flex min-h-11 items-center gap-2">
                  <MapPin aria-hidden="true" size={16} className="shrink-0" />
                  Pontianak, Indonesia
                </span>
            </div>
          </div>

          <div className="resume-content grid gap-8 px-5 py-8 sm:px-8 sm:py-10 @3xl:grid-cols-[minmax(0,1fr)_minmax(12rem,0.36fr)] @3xl:gap-12">
            <div className="min-w-0 space-y-10">
              {/* profile */}
              <section>
                <h2 className="man-section-title mb-4">
                  {copy.profileTitle}
                </h2>
                <p className="max-w-prose text-base leading-7 text-on-surface-variant">
                  {copy.profileText}
                </p>
              </section>

              {/* experience */}
              <section>
                <h2 className="man-section-title mb-5">
                  {copy.experienceTitle}
                </h2>

                <div className="space-y-7">
                  {/* Dinas Sosial */}
                  <div className="border-l border-outline-variant pl-4">

                    <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-xl font-semibold text-on-surface">
                        Frontend Developer Intern
                      </h3>
                      <span className="font-mono text-xs text-muted-olive">
                        {isId ? "November 2025 – Januari 2026" : "November 2025 – January 2026"}
                      </span>
                    </div>
                    <p className="text-on-surface font-medium text-sm mb-4">
                      Dinas Sosial Kabupaten Kubu Raya, Pontianak, Indonesia
                    </p>
                    <ul className="ml-4 list-disc space-y-2 text-sm leading-6 text-on-surface-variant">
                      <li>
                        {isId
                          ? "Mengganti rekap berkas manual dengan dashboard web berbasis peran untuk staf Dinas Sosial."
                          : "Replaced a manual document workflow with a role-based web dashboard for Social Services staff."}
                      </li>
                      <li>
                        {isId
                          ? "Membuat fitur unggah berkas, pelacakan status secara langsung, dan manajemen akun internal."
                          : "Implemented file uploads, live status tracking, and internal user management."}
                      </li>
                      <li>
                        {isId
                          ? "Menambahkan log aktivitas dan proteksi rute untuk menjaga akses data dan jejak audit."
                          : "Added activity logging and route guards to keep internal records auditable."}
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* projects */}
              <section>
                <h2 className="man-section-title mb-5">
                  {copy.projectsTitle}
                </h2>

                <div className="space-y-7">
                  <div className="border-l border-outline-variant pl-4">
                    <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-xl font-semibold text-on-surface">CREED</h3>
                      <span className="font-mono text-xs text-muted-olive">
                        {isId ? "Alat keamanan" : "Security tooling"}
                      </span>
                    </div>
                    <p className="mb-3 text-sm font-medium text-on-surface">Rust · Tokio</p>
                    <p className="text-sm leading-6 text-on-surface-variant">
                      {isId
                        ? "CLI untuk mengaudit kredensial yang terekspos di file konfigurasi dan riwayat commit."
                        : "A CLI for auditing exposed credentials in configuration files and commit history."}
                    </p>
                  </div>

                  {/* Invoicing SaaS */}
                  <div className="border-l border-outline-variant pl-4">

                    <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-xl font-semibold text-on-surface">
                        Automated Invoicing SaaS
                      </h3>
                      <span className="font-mono text-xs text-muted-olive">
                        {isId ? "Proyek Pribadi" : "Personal Project"}
                      </span>
                    </div>
                    <p className="text-on-surface font-medium text-sm mb-4">
                      Next.js · TypeScript · Prisma · PostgreSQL · Midtrans ·
                      Server Actions
                    </p>
                    <ul className="ml-4 list-disc space-y-2 text-sm leading-6 text-on-surface-variant">
                      <li>
                        {isId
                          ? "Membuat aplikasi penagihan untuk bisnis kecil dengan pembuatan invoice otomatis, ekspor PDF, dan pengingat email terjadwal."
                          : "Created a billing app for small businesses with automated invoice creation, PDF export, and scheduled email reminders."}
                      </li>
                      <li>
                        {isId
                          ? "Menghubungkan Midtrans lewat Next.js Server Actions dengan validasi sesi dan verifikasi status pembayaran."
                          : "Connected Midtrans via Next.js Server Actions with session validation and payment status verification."}
                      </li>
                      <li>
                        {isId
                          ? "Merancang skema database, logika penagihan, dan dashboard klien dari awal sampai siap pakai."
                          : "Designed the database schema, billing rules, and client dashboard from scratch."}
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* education */}
              <section>
                <h2 className="man-section-title mb-5">
                  {copy.educationTitle}
                </h2>

                <div className="border-l border-outline-variant pl-4">
                  <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="text-xl font-semibold text-on-surface">
                      Universitas Muhammadiyah Pontianak
                    </h3>
                    <span className="font-mono text-xs text-muted-olive">
                      2022 – 2026
                    </span>
                  </div>
                  <p className="text-sm leading-6 text-on-surface-variant">
                    {isId
                      ? "S1 Teknik Informatika"
                      : "B.Sc. in Informatics Engineering"}
                  </p>
                  <p className="mt-1 font-mono text-xs text-muted-olive">
                    {isId ? "IPK: 3.63 / 4.00" : "GPA: 3.63 / 4.00"}
                  </p>
                </div>
              </section>
            </div>

            <div className="resume-sidebar min-w-0 space-y-8 border-t border-outline-variant pt-8 @3xl:border-t-0 @3xl:border-l @3xl:pt-0 @3xl:pl-8">
              {/* availability section */}
              <section>
                <h2 className="workspace-kicker mb-4">
                  {copy.availableFor}
                </h2>
                <div className="flex flex-col gap-3 text-sm font-light text-on-surface-variant">
                  <div className="flex flex-col gap-1">
                    <span className="text-on-surface font-medium text-sm">
                      {copy.fullTimeRoles}
                    </span>
                    <span className="text-xs text-muted-olive leading-relaxed">
                      {copy.fullTimeDesc}
                    </span>
                  </div>
                  <div className="h-[0.5px] bg-surface-container"></div>
                  <div className="flex flex-col gap-1">
                    <span className="text-on-surface font-medium text-sm">
                      {copy.freelanceProjects}
                    </span>
                    <span className="text-xs text-muted-olive leading-relaxed">
                      {copy.freelanceDesc}
                    </span>
                  </div>
                </div>
              </section>

              {/* links */}
              <section>
                <h2 className="workspace-kicker mb-3">
                  {copy.linksTitle}
                </h2>
                <div className="flex flex-col text-sm text-on-surface-variant">
                  <a
                    href="https://github.com/Adibayuluthfiansyah"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center gap-3 underline-offset-4 hover:underline"
                  >
                    <Github
                      size={18}
                      aria-hidden="true"
                    />
                    GitHub
                  </a>
                  <a
                    href="https://www.linkedin.com/in/adibayuluthfiansyah/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center gap-3 underline-offset-4 hover:underline"
                  >
                    <Linkedin
                      size={18}
                      aria-hidden="true"
                    />
                    LinkedIn
                  </a>
                  <a
                    href="https://instagram.com/adibayuluthfiansyah"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center gap-3 underline-offset-4 hover:underline"
                  >
                    <Instagram
                      size={18}
                      aria-hidden="true"
                    />
                    Instagram
                  </a>
                </div>
              </section>

              {/* tech stack */}
              <section>
                <h2 className="workspace-kicker mb-4">
                  {copy.techStackTitle}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Go (Golang)",
                    "TypeScript",
                    "JavaScript",
                    "Next.js",
                    "React",
                    "Node.js",
                    "PostgreSQL",
                    "Prisma",
                  ].map((skill) => (
                    <span
                      key={skill}
                      className="border border-outline-variant px-2 py-1 font-mono text-xs text-on-surface-variant"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>

              {/* tools */}
              <section>
                <h2 className="workspace-kicker mb-4">
                  {copy.toolsTitle}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {["Docker", "Nginx", "Git", "Bruno"].map((tool) => (
                    <span
                      key={tool}
                      className="border border-outline-variant px-2 py-1 font-mono text-xs text-on-surface-variant"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </section>
            </div>
          </div>
      </div>
    </div>
    </IdeShell>
  );
}
