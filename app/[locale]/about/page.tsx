import IdeShell from "@/components/ide/IdeShell";
import { Link } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function About({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profile).replace(/</g, "\\u003c") }}
      />
      <div className="editorial-surface min-h-[calc(100dvh-var(--tmux-topbar)-var(--tmux-statusline))]">
        <div id="about" className="workspace-page">
          <header className="border-b border-soft-border pb-8 sm:pb-10">
            <p aria-hidden="true" className="workspace-kicker mb-5">$ man adibayu</p>
            <h1 className="workspace-heading max-w-[28ch] text-white-wash">
              {profile.mainEntity.name}
            </h1>
            <p className="mt-4 text-base text-muted-olive sm:text-lg">{t("role")}</p>
          </header>

          <div className="grid gap-10 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,18rem)] lg:gap-16 lg:pt-12">
            <div className="min-w-0 space-y-8">
              <section aria-labelledby="about-work">
                <h2 id="about-work" className="font-display text-xl font-semibold text-white-wash sm:text-2xl">
                  {t("workHeading")}
                </h2>
                <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-muted-olive">
                  {t("bio1")}
                </p>
                <Link href="/projects#project-2" className="mt-2 inline-flex min-h-11 items-center font-mono text-sm text-white-wash underline decoration-pink underline-offset-4 transition-colors hover:text-pink-dark">
                  {t("projectLink")}
                </Link>
              </section>
              <section aria-labelledby="about-security" className="border-t border-soft-border pt-8">
                <h2 id="about-security" className="font-display text-xl font-semibold text-white-wash sm:text-2xl">
                  {t("securityHeading")}
                </h2>
                <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-muted-olive">
                  {t("bio2")}
                </p>
                <Link href="/projects#certificates" className="mt-2 inline-flex min-h-11 items-center font-mono text-sm text-white-wash underline decoration-pink underline-offset-4 transition-colors hover:text-pink-dark">
                  {t("certificateLink")}
                </Link>
              </section>
            </div>
            <aside
              id="skills"
              aria-labelledby="about-stack"
              className="grid scroll-mt-20 content-start gap-6 border-t border-soft-border pt-8 sm:grid-cols-2 lg:grid-cols-1 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
            >
              <div>
                <h2 id="about-stack" className="mb-3 font-mono text-sm font-semibold text-white-wash">
                  {t("techStack1Title")}
                </h2>
                <ul className="space-y-2 font-mono text-sm text-muted-olive">
                  <li>TypeScript</li>
                  <li>Go / Rust</li>
                  <li>MySQL / PostgreSQL</li>
                  <li>REST APIs</li>
                </ul>
              </div>
              <div>
                <h2 className="mb-3 font-mono text-sm font-semibold text-white-wash">{t("techStack2Title")}</h2>
                <ul className="space-y-2 font-mono text-sm text-muted-olive">
                  <li>React / Next.js</li>
                  <li>Tailwind CSS</li>
                  <li>Docker</li>
                  <li>Git / Linux</li>
                </ul>
              </div>
              <Link href="/resume" className="inline-flex min-h-11 items-center font-mono text-sm text-white-wash underline decoration-pink underline-offset-4 transition-colors hover:text-pink-dark">
                {t("resumeLink")}
              </Link>
            </aside>
          </div>
        </div>
      </div>
    </IdeShell>
  );
}
