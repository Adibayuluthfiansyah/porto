import "./cv.css";
import { Link } from "@/i18n/routing";
import {
  Github,
  Linkedin,
  Instagram,
} from "lucide-react";
import IdeShell from "@/components/ide/IdeShell";
import ResumeSectionNav from "@/components/recon/ResumeSectionNav";
import { techStack } from "@/lib/tech-stack";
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
      ? "Saya membangun antarmuka arsip surat Dinsos Kubu Raya. Di o7ong, saya merancang skema PostgreSQL dan menghubungkan sistem penagihan ke Midtrans."
      : "I built the document archive interface for Kubu Raya Social Services. For o7ong, I designed the PostgreSQL schema and integrated Midtrans, an Indonesian payment gateway.",
    experienceTitle: isId ? "Pengalaman" : "Experience",
    projectsTitle: isId ? "Proyek pilihan" : "Selected projects",
    educationTitle: isId ? "Pendidikan" : "Education",
    availableFor: isId ? "Bidang kerja" : "Areas of work",
    fullTimeRoles: isId ? "Peran" : "Roles",
    fullTimeDesc: isId
      ? "Full-Stack atau Backend Engineer"
      : "Full-Stack or Backend Engineer",
    freelanceProjects: isId ? "Proyek lepas" : "Freelance projects",
    freelanceDesc: isId
      ? "Pengembangan aplikasi web untuk tim produk dan bisnis"
      : "Web applications for product teams and businesses",
    linksTitle: isId ? "Tautan" : "Links",
  };

  return (
    <IdeShell>
      <article className="cv-sheet">
        <div className="cv-index">
          <span className="press" aria-hidden="true">CV</span>
          <ResumeSectionNav isId={isId} downloadLabel={copy.downloadPdf} />
        </div>
        <div>
          <h1 className="press">Adibayu<br/> Luthfiansyah Setyawan</h1>
          <p>{copy.role} <span>Pontianak, Indonesia</span></p>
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

                <h3>{isId ? "Magang sebagai frontend developer" : "Frontend Developer Intern"}</h3>
                <p className="cv-employer">Dinas Sosial Kabupaten Kubu Raya</p>
                <span>
                  <time dateTime="2025-11">Nov 2025</time> – <time dateTime="2026-01">Jan 2026</time>
                </span>
                <ul>
                  <li>
                    {isId
                      ? "Membuat layar arsip agar staf bisa mengunggah surat, memeriksa statusnya, dan mengelola akun."
                      : "Built the screens staff use to upload letters, check their status and manage accounts."}
                  </li>
                  <li>
                    {isId
                      ? "Menambahkan riwayat aktivitas agar staf bisa menelusuri waktu unggah setiap surat. Membatasi akses ke halaman internal."
                      : "Added an activity log so staff can trace when each letter was uploaded. Restricted access to internal pages with route guards."}
                  </li>
                </ul>
                <Link className="cv-proof" prefetch={false} href="/projects#project-info-dinsos-kubu-raya">
                  {isId ? "Lihat alur pengarsipan surat" : "See how staff file a letter"} ↗
                </Link>
              </section>

              <section id="cv-projects">
                <h2>
                  {copy.projectsTitle}
                </h2>

                <div>
                  <div>
                    <h3><Link prefetch={false} href="/projects#project-info-creed">CREED ↗</Link></h3>
                    <span>{isId ? "Kontributor · Proyek sumber terbuka" : "Contributor · Open source"}</span>
                    <p className="cv-stack">Rust · Tokio</p>
                    <p>
                      {isId
                        ? "Ikut mengembangkan CLI Rust untuk memeriksa kebocoran kredensial di repositori publik GitHub dan meninjau konfigurasi situs web."
                        : "Contributed to a Rust CLI that checks public GitHub repositories for exposed credentials and reviews website configurations."}
                    </p>
                  </div>
                  <div>
                    <h3><Link prefetch={false} href="/projects#project-info-riffkernel">RiffKernel ↗</Link></h3>
                    <span>{isId ? "Proyek pribadi · Audio · Beta" : "Personal project · Audio · Beta"}</span>
                    <p className="cv-stack">Rust · WebAssembly · Web Audio API</p>
                    <p>
                      {isId
                        ? "Saya menulis pengolah efek gitar dalam Rust dan mengompilasinya ke WebAssembly agar audio bisa diproses langsung di browser. Pengujian dengan gitar dan antarmuka audio fisik masih diperlukan."
                        : "I wrote the guitar effects engine in Rust and compiled it to WebAssembly to process audio in the browser. Testing with a physical guitar and audio interface is still pending."}
                    </p>
                  </div>
                  <div>
                    <h3>
                      <Link prefetch={false} href="/projects#project-info-o7ong-invoicing">{isId ? "o7ong · Penagihan" : "o7ong · Invoicing"} ↗</Link>
                    </h3>
                    <span>{isId ? "Proyek pribadi · Full-stack" : "Personal project · Full-stack"}</span>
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
                          ? "Membuat dasbor untuk membedakan tagihan yang masih terbuka dari pembayaran yang sudah dikonfirmasi Midtrans."
                          : "Built a dashboard that distinguishes outstanding invoices from payments confirmed by Midtrans."}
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
                <h2>{isId?"Apresiasi":"Recognition"}</h2>
                <p>{isId ? "Saya melaporkan celah keamanan web kepada tim CSIRT BMKG." : "I reported a web vulnerability to BMKG’s incident response team."}</p>
                <a className="cv-certificate" href="/CSIRT-BMKG.pdf">{isId ? "Sertifikat apresiasi" : "Certificate of appreciation"} (PDF) ↗</a>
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

              {techStack(isId).map(({ field, label, value }) => (
                <section key={field}>
                  <h2>{label}</h2>
                  <p>{value}</p>
                </section>
              ))}
            </div>
          </div>
        </div>
      </article>
    </IdeShell>
  );
}
