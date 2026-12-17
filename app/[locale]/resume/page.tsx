import "./cv.css";
import localFont from "next/font/local";
import {
  Github,
  Linkedin,
  Instagram,
} from "lucide-react";
import IdeShell from "@/components/ide/IdeShell";
import ResumeSectionNav from "@/components/recon/ResumeSectionNav";
import { setRequestLocale } from "next-intl/server";

const upright = localFont({
  src: "../../fonts/Newsreader-Regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export default async function Resume({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isId = locale === "id";

  const copy = {
    downloadPdf: isId ? "Unduh PDF" : "Download PDF",
    role: isId ? "Pengembang full-stack" : "Full-stack developer",
    profileTitle: isId ? "Profil" : "Profile",
    profileText: isId
      ? "Saya membuat aplikasi web untuk instansi pemerintah dan usaha lokal di Pontianak. Saya juga menerima sertifikat apresiasi dari BMKG setelah melaporkan celah keamanan web ke tim CSIRT mereka."
      : "I build web apps for government agencies and local businesses in Pontianak. I received a certificate of appreciation from BMKG for reporting a web vulnerability to its incident response team.",
    experienceTitle: isId ? "Pengalaman" : "Experience",
    projectsTitle: isId ? "Proyek pilihan" : "Selected projects",
    educationTitle: isId ? "Pendidikan" : "Education",
    availableFor: isId ? "Ketersediaan" : "Availability",
    fullTimeRoles: isId ? "Posisi purnawaktu" : "Full-time roles",
    fullTimeDesc: isId
      ? "Full-Stack atau Backend Engineer"
      : "Full-Stack or Backend Engineer",
    freelanceProjects: isId ? "Proyek lepas" : "Freelance projects",
    freelanceDesc: isId
      ? "Pengembangan aplikasi web untuk tim produk dan bisnis"
      : "Web applications for product teams and businesses",
    linksTitle: isId ? "Tautan" : "Links",
    techStackTitle: isId ? "Teknologi" : "Tech stack",
    toolsTitle: isId ? "Alat" : "Tools",
  };

  return (
    <IdeShell>
      <article className="cv-sheet">
        <div className="cv-index">
          <span aria-hidden="true">CV</span>
          <ResumeSectionNav isId={isId} downloadLabel={copy.downloadPdf} />
        </div>
        <div>
          <h1><span className={upright.className}>Adibayu Luthfiansyah</span> <i>Setyawan</i></h1>
          <p>{copy.role} · Pontianak, Indonesia</p>
          <a href="mailto:adibayu@adibayuluthfiansyah.dev">adibayu@adibayuluthfiansyah.dev</a>
          <div className="cv-record">
            <div>
              <section id="cv-profile">
                <h2>
                  {copy.profileTitle}
                </h2>
                <p>
                  {copy.profileText}
                </p>
              </section>

              <section id="cv-experience">
                <h2>
                  {copy.experienceTitle}
                </h2>

                <div>
                  <div>

                    <div>
                      <h3>
                        {isId ? "Magang sebagai frontend developer" : "Frontend Developer Intern"}
                      </h3>
                      <span>
                        {isId ? "November 2025 – Januari 2026" : "November 2025 – January 2026"}
                      </span>
                    </div>
                    <p>
                      Dinas Sosial Kabupaten Kubu Raya, Pontianak, Indonesia
                    </p>
                    <ul>
                      <li>
                        {isId
                          ? "Membuat antarmuka aplikasi arsip untuk mengunggah dokumen, memantau status berkas, dan mengelola akun staf."
                          : "Built an interface that lets staff upload documents, track their status, and manage accounts."}
                      </li>
                      <li>
                        {isId
                          ? "Menambahkan log aktivitas untuk audit dan membatasi akses ke halaman internal."
                          : "Added activity logs for audits and route guards to restrict access to internal pages."}
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              <section id="cv-projects">
                <h2>
                  {copy.projectsTitle}
                </h2>

                <div>
                  <div>
                    <div>
                      <h3>CREED</h3>
                      <span>
                        {isId ? "Alat keamanan" : "Security tooling"}
                      </span>
                    </div>
                    <p className="cv-stack">Rust · Tokio</p>
                    <p>
                      {isId
                        ? "Ikut mengembangkan CLI Rust untuk memeriksa kebocoran kredensial di repositori publik GitHub dan meninjau konfigurasi situs web."
                        : "Contributed to a Rust CLI that checks public GitHub repositories for exposed credentials and reviews website configurations."}
                    </p>
                  </div>

                  <div>

                    <div>
                      <h3>
                        {isId ? "o7ong · Penagihan" : "o7ong · Invoicing"}
                      </h3>
                      <span>
                        {isId ? "Proyek pribadi" : "Personal project"}
                      </span>
                    </div>
                    <p className="cv-stack">
                      Next.js · TypeScript · Prisma · PostgreSQL · Midtrans ·
                      Server Actions
                    </p>
                    <ul>
                      <li>
                        {isId
                          ? "Membuat aplikasi untuk menyusun tagihan, mengekspornya ke PDF, dan mengirimkannya lewat email."
                          : "Built an app for creating invoices, exporting them as PDFs, and emailing them to clients."}
                      </li>
                      <li>
                        {isId
                          ? "Mengintegrasikan Midtrans untuk pembayaran tagihan."
                          : "Integrated Midtrans for invoice payments."}
                      </li>
                      <li>
                        {isId
                          ? "Merancang skema basis data dan membuat dasbor penagihan."
                          : "Designed the database schema and built the billing dashboard."}
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              <section id="cv-education">
                <h2>
                  {copy.educationTitle}
                </h2>

                <div>
                  <div>
                    <h3>
                      Universitas Muhammadiyah Pontianak
                    </h3>
                    <span>
                      2022 – 2026
                    </span>
                  </div>
                  <p>
                    {isId
                      ? "S1 Teknik Informatika"
                      : "B.Sc. in Informatics Engineering"}
                  </p>
                  <p>
                    {isId ? "IPK 3,63 / 4,00" : "GPA 3.63 / 4.00"}
                  </p>
                </div>
              </section>
            </div>

            <div>
              <section>
                <h2>
                  {copy.availableFor}
                </h2>
                <div>
                  <div>
                    <span>
                      {copy.fullTimeRoles}
                    </span>
                    <span>
                      {copy.fullTimeDesc}
                    </span>
                  </div>
                  <div>
                    <span>
                      {copy.freelanceProjects}
                    </span>
                    <span>
                      {copy.freelanceDesc}
                    </span>
                  </div>
                </div>
              </section>

              <section>
                <h2>
                  {copy.linksTitle}
                </h2>
                <div>
                  <a
                    href="https://github.com/Adibayuluthfiansyah"
                    target="_blank"
                    rel="noopener noreferrer"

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

                  >
                    <Instagram
                      size={18}
                      aria-hidden="true"
                    />
                    Instagram
                  </a>
                </div>
              </section>

              <section>
                <h2>
                  {copy.techStackTitle}
                </h2>
                <p>
                  {[
                    "Go (Golang)",
                    "TypeScript",
                    "JavaScript",
                    "Next.js",
                    "React",
                    "Node.js",
                    "PostgreSQL",
                    "Prisma",
                  ].join(" · ")}
                </p>
              </section>

              <section>
                <h2>
                  {copy.toolsTitle}
                </h2>
                <p>
                  {["Docker", "Nginx", "Git", "Bruno"].join(" · ")}
                </p>
              </section>
            </div>
          </div>
        </div>
      </article>
    </IdeShell>
  );
}
