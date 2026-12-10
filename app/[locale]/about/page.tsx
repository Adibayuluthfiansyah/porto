import IdeShell from "@/components/ide/IdeShell";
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
      <section id="about" className="workspace-page">
        <header className="mb-6">
          <p className="workspace-kicker mb-2">~ $ man adibayu</p>
          <h1 className="workspace-heading">
            {t("heading1")} {t("heading2")}
          </h1>
        </header>

        <article className="tui-pane">
          <div className="tui-pane-header">
            <span>
              <span className="tui-pane-index">ADIBAYU(1)</span>{" "}
              <span className="text-on-surface-variant">~/about.md</span>
            </span>
            <span className="text-outline">MAN PAGE</span>
          </div>

          <div className="grid gap-8 p-5 sm:p-8 xl:grid-cols-[minmax(0,1fr)_minmax(15rem,19rem)] xl:gap-10">
            <div className="max-w-[65ch] space-y-6">
              <div>
                <h2 className="man-section-title mb-3">NAME</h2>
                <p className="font-mono text-sm text-on-surface">
                  adibayu - Adibayu Luthfiansyah Setyawan, Full-Stack Developer (Pontianak, Indonesia)
                </p>
              </div>

              <div>
                <h2 className="man-section-title mb-3">DESCRIPTION</h2>
                <div className="space-y-4 font-sans text-base leading-7 text-on-surface-variant">
                  <p className="text-on-surface">
                    {t.rich("bio1", {
                      b: (chunks) => <strong className="font-semibold text-primary">{chunks}</strong>,
                    })}
                  </p>
                  <p>{t("bio2")}</p>
                  <p>{t("bio3")}</p>
                </div>
              </div>
            </div>

            <aside
              id="skills"
              className="grid scroll-mt-20 gap-6 border-t border-border pt-6 sm:grid-cols-2 xl:grid-cols-1 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-8"
            >
              <div>
                <h2 className="man-section-title mb-3">{t("techStack1Title")}</h2>
                <ul className="space-y-2 font-mono text-xs text-on-surface-variant sm:text-sm">
                  <li><span className="mr-2 text-primary">-</span>TypeScript</li>
                  <li><span className="mr-2 text-primary">-</span>Go (Golang) / Rust</li>
                  <li><span className="mr-2 text-primary">-</span>MySQL / PostgreSQL</li>
                  <li><span className="mr-2 text-primary">-</span>RESTful APIs</li>
                </ul>
              </div>
              <div>
                <h2 className="man-section-title mb-3">{t("techStack2Title")}</h2>
                <ul className="space-y-2 font-mono text-xs text-on-surface-variant sm:text-sm">
                  <li><span className="mr-2 text-primary">-</span>React / Next.js</li>
                  <li><span className="mr-2 text-primary">-</span>Tailwind CSS</li>
                  <li><span className="mr-2 text-primary">-</span>Docker</li>
                  <li><span className="mr-2 text-primary">-</span>Git / DevOps / Linux</li>
                </ul>
              </div>
            </aside>
          </div>
        </article>
      </section>
    </IdeShell>
  );
}
