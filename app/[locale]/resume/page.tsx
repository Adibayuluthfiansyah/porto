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
      ? "Full-Stack Developer dengan pengalaman membangun sistem produksi untuk instansi pemerintah dan UMKM. Fokus saya sekarang adalah keamanan siber, dan saya masih belajar serta berlatih bug hunting."
      : "Full-Stack Developer with experience building production systems for government agencies and MSMEs. My current focus is cybersecurity, and I'm still learning and practicing bug hunting.",
    experienceTitle: isId ? "Pengalaman" : "Experience",
    projectsTitle: isId ? "Proyek" : "Projects",
    educationTitle: isId ? "Pendidikan" : "Education",
    availableFor: isId ? "Tersedia Untuk" : "Available For",
    fullTimeRoles: isId ? "Peran full-time" : "Full-time roles",
    fullTimeDesc: isId
      ? "Posisi Full-Stack Developer"
      : "Full-Stack Developer roles",
    freelanceProjects: isId ? "Proyek freelance" : "Freelance projects",
    freelanceDesc: isId
      ? "Pengembangan web full-stack untuk startup dan UMKM"
      : "Full-stack web development for startups and MSMEs",
    linksTitle: "Links",
    techStackTitle: "Tech Stack",
    toolsTitle: "Tools",
  };

  return (
    <IdeShell>
    <div className="workspace-page resume-page">
      <style>{`
        @media print {
          nav,
          header,
          aside,
          footer,
          .no-print {
            display: none !important;
          }
          section {
            page-break-inside: avoid;
          }
          * {
            color: black !important;
            background: white !important;
          }
          .border-l,
          [class*="border-"] {
            border-color: #333 !important;
          }
          .rounded-full {
            background-color: #000 !important;
          }
          * {
            box-shadow: none !important;
            transition: none !important;
          }
          main#main,
          div:has(> main#main),
          .resume-page {
            padding: 0 !important;
          }
          .resume-page {
            max-width: 100% !important;
            margin: 0 !important;
          }
          .ring-4 {
            box-shadow: none !important;
          }
          body {
            margin: 0;
            padding: 20px;
          }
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
            className="inline-flex min-h-10 items-center gap-2 border border-primary bg-primary/10 px-3 font-mono text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-on-primary"
          >
            <Download aria-hidden="true" size={14} />
            {copy.downloadPdf}
          </a>
        </div>

          <div className="border-b border-outline-variant px-5 py-8 sm:px-8 sm:py-10">
            <h1 className="workspace-heading max-w-[24ch]">
              Adibayu Luthfiansyah Setyawan
            </h1>
            <p className="workspace-kicker mt-3">{copy.role}</p>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-sm text-on-surface-variant">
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

          <div className="grid gap-8 px-5 py-8 sm:px-8 sm:py-10 @3xl:grid-cols-[minmax(0,1fr)_minmax(12rem,0.36fr)] @3xl:gap-12">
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
                  {/* PT Cangkir Tech */}
                  <div className="border-l border-outline-variant pl-4">

                    <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-xl font-semibold text-on-surface">
                        Co-Founder & Lead Engineer
                      </h3>
                      <span className="font-mono text-xs text-outline">
                        January 2026 – Present
                      </span>
                    </div>
                    <p className="text-on-surface font-medium text-sm mb-4">
                      PT Cangkir Tech, Pontianak, Indonesia
                    </p>
                    <ul className="ml-4 list-disc space-y-2 text-sm leading-6 text-on-surface-variant">
                      <li>
                        {isId
                          ? "Mendirikan PT Cangkir Tech dan memimpin pengerjaan proyek klien dari penggalian kebutuhan dan penentuan lingkup teknis hingga rilis."
                          : "Co-founded PT Cangkir Tech and led client delivery from discovery and technical scoping to release."}
                      </li>
                      <li>
                        {isId
                          ? "Membangun sistem web untuk klien UMKM di Pontianak, menerjemahkan kebutuhan bisnis menjadi produk yang berjalan sesuai tenggat."
                          : "Built web systems for MSME clients in Pontianak, turning business requirements into working products under real deadlines."}
                      </li>
                      <li>
                        {isId
                          ? "Menyusun arah teknis dan standar kode untuk tim kecil."
                          : "Set technical direction and code standards for a small team."}
                      </li>
                    </ul>
                  </div>

                  {/* Dinas Sosial */}
                  <div className="border-l border-outline-variant pl-4">

                    <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-xl font-semibold text-on-surface">
                        Frontend Developer Intern
                      </h3>
                      <span className="font-mono text-xs text-outline">
                        November 2025 – January 2026
                      </span>
                    </div>
                    <p className="text-on-surface font-medium text-sm mb-4">
                      Dinas Sosial Kabupaten Kubu Raya, Pontianak, Indonesia
                    </p>
                    <ul className="ml-4 list-disc space-y-2 text-sm leading-6 text-on-surface-variant">
                      <li>
                        {isId
                          ? "Mengganti proses dokumen manual dengan dashboard berbasis peran untuk instansi sosial pemerintah."
                          : "Replaced manual document handling with a role-based dashboard for a government social services agency."}
                      </li>
                      <li>
                        {isId
                          ? "Membangun alur unggah dokumen, pelacakan real-time, dan administrasi pengguna untuk manajemen kasus internal."
                          : "Built document upload, real-time tracking, and user administration for internal case management."}
                      </li>
                      <li>
                        {isId
                          ? "Menambahkan pencatatan aktivitas dan protected route untuk kebutuhan audit dan keamanan data."
                          : "Added activity logging and protected routes for audit and data security."}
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
                  {/* E-Commerce */}
                  <div className="border-l border-outline-variant pl-4">

                    <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-xl font-semibold text-on-surface">
                        Full-Stack E-Commerce Platform
                      </h3>
                      <span className="font-mono text-xs text-outline">
                        {isId ? "Proyek Pribadi" : "Personal Project"}
                      </span>
                    </div>
                    <p className="text-on-surface font-medium text-sm mb-4">
                      Next.js · NestJS · TypeScript · PostgreSQL · Prisma ·
                      Midtrans
                    </p>
                    <ul className="ml-4 list-disc space-y-2 text-sm leading-6 text-on-surface-variant">
                      <li>
                        {isId
                          ? "Membangun platform e-commerce multi-vendor dengan dashboard Admin, Seller, dan Customer."
                          : "Built a multi-vendor e-commerce platform with Admin, Seller, and Customer dashboards."}
                      </li>
                      <li>
                        {isId
                          ? "Membangun backend type-safe berbasis NestJS dan Prisma untuk menjaga integritas data, lalu mengintegrasikan cloud media storage dan Midtrans untuk alur checkout."
                          : "Built a type-safe backend with NestJS and Prisma to maintain data integrity, then integrated cloud media storage and Midtrans for checkout."}
                      </li>
                      <li>
                        {isId
                          ? "Menangani eksekusi full-stack end-to-end: desain skema, kontrak API, implementasi frontend, hingga deployment cloud."
                          : "Owned full-stack execution end to end: schema design, API contracts, frontend implementation, and cloud deployment."}
                      </li>
                    </ul>
                  </div>

                  {/* Invoicing SaaS */}
                  <div className="border-l border-outline-variant pl-4">

                    <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-xl font-semibold text-on-surface">
                        Automated Invoicing SaaS
                      </h3>
                      <span className="font-mono text-xs text-outline">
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
                          ? "Membangun SaaS invoicing untuk bisnis kecil yang mengotomatisasi pembuatan invoice, pengingat email, dan pelacakan pembayaran dengan scheduled jobs."
                          : "Built an invoicing SaaS for small businesses that automated invoice generation, email reminders, and collection tracking with scheduled jobs."}
                      </li>
                      <li>
                        {isId
                          ? "Mengintegrasikan Midtrans dengan Next.js Server Actions yang aman untuk menghadirkan alur pembayaran production-ready dengan pengamanan autentikasi modern."
                          : "Integrated Midtrans using secure Next.js Server Actions to deliver a production-ready payment flow with modern authentication safeguards."}
                      </li>
                      <li>
                        {isId
                          ? "Merancang produk secara end-to-end, dari skema database dan logika billing hingga dashboard klien, untuk menyelesaikan masalah invoicing nyata bagi pemilik bisnis."
                          : "Designed the product end to end, from database schema and billing logic to the client dashboard, to solve real invoicing pain points for business owners."}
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
                    <span className="font-mono text-xs text-outline">
                      2022 – 2026
                    </span>
                  </div>
                  <p className="text-sm leading-6 text-on-surface-variant">
                    {isId
                      ? "S1 Informatika (Teknik Informatika)"
                      : "Bachelor of Computer Science in Informatics Engineering"}
                  </p>
                  <p className="mt-1 font-mono text-xs text-outline">
                    GPA: 3.63 / 4.00
                  </p>
                </div>
              </section>
            </div>

            <div className="min-w-0 space-y-8 border-t border-outline-variant pt-8 @3xl:border-t-0 @3xl:border-l @3xl:pt-0 @3xl:pl-8">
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
                    <span className="text-xs text-outline leading-relaxed">
                      {copy.fullTimeDesc}
                    </span>
                  </div>
                  <div className="h-[0.5px] bg-surface-container"></div>
                  <div className="flex flex-col gap-1">
                    <span className="text-on-surface font-medium text-sm">
                      {copy.freelanceProjects}
                    </span>
                    <span className="text-xs text-outline leading-relaxed">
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
