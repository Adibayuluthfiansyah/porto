import { getTranslations, setRequestLocale } from "next-intl/server";
import IdeShell from "@/components/ide/IdeShell";

export default async function Contact({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact");
  const email = t("emailValue");

  const profiles = [
    {
      label: "GitHub",
      value: "github.com/Adibayuluthfiansyah",
      href: "https://github.com/Adibayuluthfiansyah",
    },
    {
      label: "LinkedIn",
      value: "linkedin.com/in/adibayuluthfiansyah",
      href: "https://www.linkedin.com/in/adibayuluthfiansyah/",
    },
    {
      label: t("instagramLabel"),
      value: t("instagramValue"),
      href: "https://instagram.com/adibayuluthfiansyah",
    },
  ];

  return (
    <IdeShell>
      <div className="editorial-surface min-h-[calc(100dvh-var(--tmux-topbar)-var(--tmux-statusline))]">
        <section id="contact" aria-labelledby="contact-heading" className="workspace-page">
          <p aria-hidden="true" className="workspace-kicker mb-5">$ cat ~/.contacts</p>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-16">
            <div className="min-w-0">
              <h1 id="contact-heading" className="workspace-heading text-white-wash">{t("heading")}</h1>
              <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-muted-olive sm:text-lg">
                {t("description")}
              </p>
              <address className="mt-6 not-italic">
                <a href={`mailto:${email}`} className="group inline-flex min-h-11 max-w-full flex-col justify-center gap-1 border-l-2 border-pink bg-ink px-4 py-3 transition-colors hover:bg-olive sm:px-5">
                  <span className="font-medium text-white-wash group-hover:underline group-hover:underline-offset-4">
                    {t("emailAction")}
                  </span>
                  <span className="wrap-anywhere font-mono text-sm text-muted-olive">{email}</span>
                </a>
              </address>
            </div>

            <section aria-labelledby="contact-profiles" className="min-w-0 border-t border-soft-border pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <h2 id="contact-profiles" className="mb-2 font-mono text-sm font-semibold text-white-wash">
                {t("profiles")}
              </h2>
              <ul className="divide-y divide-soft-border">
                {profiles.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex min-h-11 flex-col justify-center gap-1 py-3"
                    >
                      <span className="font-medium text-white-wash transition-colors group-hover:text-pink-dark">
                        {link.label}
                      </span>
                      <span className="wrap-anywhere font-mono text-xs text-muted-olive">{link.value}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </section>
      </div>
    </IdeShell>
  );
}
