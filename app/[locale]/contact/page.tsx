import { getTranslations, setRequestLocale } from "next-intl/server";
import IdeShell from "@/components/ide/IdeShell";
import ContactChannelClient from "@/components/recon/ContactChannelClient";

export default async function Contact({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isId = locale === "id";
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
        <ContactChannelClient
          email={email}
          heading={t("heading")}
          description={t("description")}
          emailAction={t("emailAction")}
          profilesHeading={t("profiles")}
          profiles={profiles}
          isId={isId}
        />
      </div>
    </IdeShell>
  );
}
