import { getTranslations, setRequestLocale } from "next-intl/server";
import IdeShell from "@/components/ide/IdeShell";

export default async function Contact({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact");

  const contactLinks = [
    {
      channel: "email",
      label: t("emailLabel"),
      value: t("emailValue"),
      href: "mailto:adibayu@adibayuluthfiansyah.dev",
      external: false,
    },
    {
      channel: "github",
      label: "GitHub",
      value: "github.com/Adibayuluthfiansyah",
      href: "https://github.com/Adibayuluthfiansyah",
      external: true,
    },
    {
      channel: "linkedin",
      label: "LinkedIn",
      value: "linkedin.com/in/adibayuluthfiansyah",
      href: "https://www.linkedin.com/in/adibayuluthfiansyah/",
      external: true,
    },
    {
      channel: "instagram",
      label: t("instagramLabel"),
      value: t("instagramValue"),
      href: "https://instagram.com/adibayuluthfiansyah",
      external: true,
    },
  ];

  return (
    <IdeShell>
      <section id="contact" className="workspace-page">
        <header className="mb-6">
          <p className="workspace-kicker mb-2">~ $ cat ~/.contacts</p>
          <h1 className="workspace-heading">
            {t("heading1")} {t("heading2")}
          </h1>
        </header>

        <div className="tui-pane max-w-3xl">
          <div className="tui-pane-header">
            <span>
              <span className="tui-pane-index">[0]</span>{" "}
              <span className="text-on-surface">~/.contacts</span>
            </span>
            <span className="text-outline">4 entries</span>
          </div>
          <ul className="divide-y divide-border/80">
            {contactLinks.map((link) => (
              <li key={link.channel}>
                <a
                  href={link.href}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                  className="group flex min-h-14 flex-col gap-1 px-4 py-3 transition-colors hover:bg-surface-container-high/60 sm:grid sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:items-center sm:gap-4 sm:px-5"
                >
                  <div className="flex items-center justify-between sm:contents">
                    <span className="font-mono text-xs text-primary">{link.label}</span>
                    <span
                      aria-hidden="true"
                      className="font-mono text-xs text-outline transition-colors group-hover:text-primary sm:order-3"
                    >
                      {link.external ? "[open ->]" : "[mail ->]"}
                    </span>
                  </div>
                  <span className="min-w-0 font-mono text-sm wrap-anywhere text-on-surface transition-colors group-hover:text-secondary sm:order-2">
                    {link.value}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </IdeShell>
  );
}
