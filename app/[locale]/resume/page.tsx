import "./cv.css";
import {
  Github,
  Linkedin,
  Instagram,
} from "lucide-react";
import IdeShell from "@/components/ide/IdeShell";
import ResumeSectionNav from "@/components/recon/ResumeSectionNav";
import { setRequestLocale } from "next-intl/server";

export default async function Resume({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isId = locale === "id";

  const copy = {
    downloadPdf: isId ? "Unduh PDF" : "Download PDF",
    role: isId ? "Pengembang full-stack" : "Full-stack developer",
    profileTitle: isId ? "Profil" : "Profile",
    profileText: isId
      ? "Saya membuat aplikasi web untuk instansi pemerintah dan usaha lokal di Pontianak. BMKG memberi saya sertifikat apresiasi setelah saya melaporkan celah keamanan web kepada tim CSIRT mereka."
      : "I build web applications for public offices and local businesses in Pontianak. BMKG gave me a certificate of appreciation for reporting a web vulnerability to its incident response team.",
    experienceTitle: isId ? "Pengalaman" : "Experience",
    projectsTitle: isId ? "Proyek pilihan" : "Selected projects",
    educationTitle: isId ? "Pendidikan" : "Education",
    availableFor: isId ? "Ketersediaan" : "Availability",
    fullTimeRoles: isId ? "Posisi full-time" : "Full-time roles",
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
          <h1>Adibayu Luthfiansyah <i>Setyawan</i></h1>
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
                          ? "Mengerjakan frontend aplikasi arsip Dinas Sosial."
                          : "Built the frontend for the department’s document archive."}
                      </li>
                      <li>
                        {isId
                          ? "Membuat halaman untuk mengunggah berkas, memeriksa statusnya, dan mengelola akun staf."
                          : "Added screens for uploading documents, checking their status and managing staff accounts."}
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
                    <p>Rust · Tokio</p>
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
                    <p>
                      Next.js · TypeScript · Prisma · PostgreSQL · Midtrans ·
                      Server Actions
                    </p>
                    <ul>
                      <li>
                        {isId
                          ? "Membuat aplikasi untuk menyusun tagihan, mengekspor PDF, dan mengirim tagihan lewat email."
                          : "Built an app for creating invoices, exporting PDFs and emailing clients."}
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
