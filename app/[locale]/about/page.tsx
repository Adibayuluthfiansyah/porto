import IdeShell from "@/components/ide/IdeShell";
import Image from "next/image";
import "./profile.css";
import AboutInteractiveClient from "@/components/recon/AboutInteractiveClient";
import { Link } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function About({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isId = locale === "id";
  const [t, metadata] = await Promise.all([getTranslations("about"),getTranslations("metadata.pages.about")]);

  const profile = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/${locale}/about`,
    inLanguage: locale,
    mainEntity: {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Adibayu Luthfiansyah Setyawan",
      jobTitle: "Full-Stack Developer",
      description: metadata("description"),
      image: `${SITE_URL}/hero.webp`,
      sameAs: [
        "https://github.com/Adibayuluthfiansyah",
        "https://linkedin.com/in/adibayuluthfiansyah/",
      ],
    },
  };

  return (
    <IdeShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(profile).replace(/</g, "\\u003c"),
        }}
      />
      <article className="folioBio" id="about">
        <div className="portrait-lead">
          <div>
            <p className="slug">MORN1NGST4R &nbsp; / &nbsp; Pontianak, Indonesia</p>
            <h1 className="press">Adibayu<br/> Luthfiansyah<br/> Setyawan</h1>
            <p>{t("intro")}</p>
            <a className="action" href="#workspace">{isId ? "Di balik layar" : "Behind the screen"} ↓</a>
          </div>
          <figure>
            <div>
              <svg viewBox="0 0 640 640" aria-hidden="true">
                <g id="portrait-ring" fill="none" stroke="currentColor">
                  {Array.from({length:64},(_,i)=><ellipse key={i} cx="320" cy="320" rx={174+i*2.1} ry={220+i*.52}
                    transform={"rotate("+(-32+i*1.2)+" 320 320)"}
                    strokeWidth={i%11===0?1.3:.64} opacity={.98-i/90}/>)}
                </g>
              </svg>
              <Image src="/hero.webp" width={432} height={578} alt={profile.mainEntity.name} unoptimized preload />
              <svg viewBox="0 0 640 640" aria-hidden="true">
                <use href="#portrait-ring" />
              </svg>
            </div>
          </figure>
        </div>
        <section id="workspace">
          <div>
            <h2>{t("workHeading")}</h2><p>{t("bio1")}</p>
            <Link href="/projects#project-info-dinsos-kubu-raya">{t("projectLink")} ↗</Link>
            <Link href="/projects#project-info-o7ong-invoicing">{isId ? "Alur tagihan o7ong" : "o7ong billing workflow"} ↗</Link>
          </div>
          <div className="studio-story">
            <Image src="/afterimage/after-hours.webp" alt="" width={1727} height={910} unoptimized />
            <div>
              <h2>{isId ? "Ruang kerja" : "Workspace"}</h2>
              <p>{t("workspace")}</p>
              <a href="https://github.com/Adibayuluthfiansyah/nvim-config">Neovim · Event Horizon ↗</a>
              <Link href="/blog/afterimage">{isId ? "Di balik AFTERIMAGE" : "Building AFTERIMAGE"} ↗</Link>
            </div>
          </div>
          <div>
            <h2>{t("securityHeading")}</h2><p>{t("bio2")}</p>
            <Link href="/projects#security">{t("certificateLink")} ↗</Link>
            <Link href="/projects#project-info-creed">{isId ? "Pemeriksaan CREED" : "Explore the CREED report"} ↗</Link>
          </div>
          <div className="studio-story">
            <Image src="/afterimage/guitar.webp" alt="" width={1672} height={941} unoptimized />
            <div>
              <h2>{isId ? "Dari senar ke kode" : "Strings and code"}</h2>
              <p>{t("bio3")}</p>
              <Link href="/projects#project-info-riffkernel">{t("audioLink")} ↗</Link>
              <Link href="/blog/riffkernel">{isId ? "Cara kerja demo" : "Inside the demo"} ↗</Link>
            </div>
          </div>
        </section>
        <AboutInteractiveClient isId={isId} />
        <section aria-labelledby="about-timeline">
          <h2 id="about-timeline">{isId ? "Pengalaman dan pendidikan" : "Work and education"}</h2>
          <ol>
            <li>
              <time dateTime="2025-11">Nov 2025</time> – <time dateTime="2026-01">Jan 2026</time>
              <h3>{isId ? "Magang sebagai frontend developer" : "Frontend Developer Intern"}</h3>
              Dinas Sosial Kabupaten Kubu Raya
            </li>
            <li>
              <time>2022</time> – <time>2026</time>
              <h3>{isId ? "S1 Teknik Informatika" : "B.Sc. in Informatics Engineering"}</h3>
              Universitas Muhammadiyah Pontianak<br />
              {isId ? "IPK 3,63 / 4,00" : "GPA 3.63 / 4.00"}
            </li>
          </ol>
          <Link href="/resume">{t("resumeLink")} ↗</Link>
          <Link href="/contact">{isId ? "Hubungi saya" : "Get in touch"} ↗</Link>
        </section>
      </article>
    </IdeShell>
  );
}
