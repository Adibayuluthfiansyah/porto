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
  const [t, metadata] = await Promise.all([
    getTranslations("about"),
    getTranslations("metadata.pages.about"),
  ]);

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
        <figure>
          <div>
            <Image
              src="/hero.webp"
              width={432}
              height={578}
              sizes="(max-width: 820px) clamp(86px, 23vw, 118px), min(19vw, 268px)"
              alt={profile.mainEntity.name}
              loading="eager"
            />
          </div>
          <figcaption>{t("role")}</figcaption>
        </figure>

        <div>
          <h1>Adibayu <br /><em>Luthfiansyah</em> <br /><span>Setyawan</span></h1>
          <p>{t("bio1")}</p>
          <Link href="/projects#dinsos-kubu-raya">{t("projectLink")} ↗</Link>
          <p>{t("bio2")}</p>
          <Link href="/projects#security">{t("certificateLink")} ↗</Link>
          <p>{t("bio3")}</p>
          <Link href="/projects#project-info-riffkernel">{t("audioLink")} ↗</Link>
        </div>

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
        </section>
        <AboutInteractiveClient isId={isId} />
      </article>
    </IdeShell>
  );
}
