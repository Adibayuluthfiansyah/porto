import IdeShell from "@/components/ide/IdeShell";
import PhosphorDitherPortrait from "@/components/recon/PhosphorDitherPortrait";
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

  const timeline = [
    {
      hash: "c91f4e2",
      period: isId ? "Nov 2025 – Jan 2026" : "Nov 2025 – Jan 2026",
      role: "Frontend Developer Intern",
      org: "Dinas Sosial Kabupaten Kubu Raya",
      summary: isId
        ? "Membangun dashboard arsip dokumen berbasis peran, unggah berkas, pelacakan status, log aktivitas, dan proteksi rute."
        : "Built the role-based document dashboard with uploads, live status tracking, activity logs, and route guards.",
    },
    {
      hash: "7a3d80b",
      period: "2022 – 2026",
      role: isId ? "S1 Teknik Informatika" : "B.Sc. Informatics Engineering",
      org: "Universitas Muhammadiyah Pontianak",
      summary: isId ? "IPK: 3.63 / 4.00" : "GPA: 3.63 / 4.00",
    },
  ];

  return (
    <IdeShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(profile).replace(/</g, "\\u003c"),
        }}
      />
      <div className="editorial-surface min-h-[calc(100dvh-var(--tmux-topbar)-var(--tmux-statusline))]">
        <div id="about" className="workspace-page">
          <header className="grid items-center gap-8 border-b border-recon-border pb-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs text-recon-muted">
                {isId ? "PROFIL · PONTIANAK, ID" : "PROFILE · PONTIANAK, ID"}
              </p>
              <h1 className="mt-3 workspace-heading text-recon-fg">
                {profile.mainEntity.name}
              </h1>
              <p className="mt-4 max-w-[46ch] text-base text-recon-body sm:text-lg">{t("role")}</p>
            </div>
            <div className="lg:col-span-5">
              <div className="mx-auto w-56 sm:w-64 lg:ml-auto lg:mr-0">
                <div className="relative h-64 w-full sm:h-72">
                  <PhosphorDitherPortrait
                    label={
                      isId
                        ? "Potret phosphor dither Adibayu Luthfiansyah Setyawan"
                        : "Phosphor dither portrait of Adibayu Luthfiansyah Setyawan"
                    }
                  />
                </div>
                <p className="mt-2 flex items-center justify-between border-t border-recon-border pt-2 font-mono text-[10px] tracking-wider text-recon-muted">
                  <span>0.02°S 109.34°E</span>
                  <span>PONTIANAK</span>
                </p>
              </div>
            </div>
          </header>

          {/* Editorial Bio + Verified git-log Timeline */}
          <div className="grid gap-12 pt-10 lg:grid-cols-12">
            <div className="space-y-10 lg:col-span-7">
              <section aria-labelledby="about-work">
                <h2 id="about-work" className="man-section-title mb-4">
                  {t("workHeading")}
                </h2>
                <p className="max-w-[60ch] text-base leading-relaxed text-recon-body">
                  {t("bio1")}
                </p>
                <Link href="/projects#dinsos-kubu-raya" className="terminal-link mt-3">
                  {t("projectLink")}
                </Link>
              </section>

              <section aria-labelledby="about-security">
                <h2 id="about-security" className="man-section-title mb-4">
                  {t("securityHeading")}
                </h2>
                <p className="max-w-[60ch] text-base leading-relaxed text-recon-body">
                  {t("bio2")}
                </p>
                <Link href="/projects#security" className="terminal-link mt-3">
                  {t("certificateLink")}
                </Link>
              </section>

              <section aria-labelledby="about-timeline">
                <h2 id="about-timeline" className="man-section-title mb-5">
                  {isId ? "Linimasa" : "Timeline"}
                </h2>
                <ol className="space-y-6 border-l border-recon-border pl-5">
                  {timeline.map((entry) => (
                    <li key={entry.hash} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[25px] top-1.5 size-2 bg-recon-amber"
                      />
                      <p className="font-mono text-xs text-recon-muted">
                        <span className="text-recon-amber">{entry.hash}</span> · {entry.period}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-medium text-recon-fg">
                        {entry.role}
                      </h3>
                      <p className="text-sm font-medium text-recon-body">{entry.org}</p>
                      <p className="mt-1.5 max-w-[56ch] text-sm leading-relaxed text-recon-muted">
                        {entry.summary}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            {/* Right 5 cols: Interactive Skill-to-Artifact Linking */}
            <AboutInteractiveClient isId={isId} resumeLabel={t("resumeLink")} />
          </div>
        </div>
      </div>
    </IdeShell>
  );
}
