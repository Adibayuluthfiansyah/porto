import { getTranslations, setRequestLocale } from "next-intl/server";
import IdeShell from "@/components/ide/IdeShell";
import Relay from "@/components/afterimage/Relay";
import CopyEmail from "@/components/afterimage/Finale";
import "./contact.css";

export default async function Contact({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isId = locale === "id";
  const t = await getTranslations("contact");
  const copy = await getTranslations("afterimage");
  const email = t("emailValue");

  const profiles = [
    {
      label: "GitHub",
      href: "https://github.com/Adibayuluthfiansyah",
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/adibayuluthfiansyah/",
    },
    {
      label: t("instagramLabel"),
      href: "https://instagram.com/adibayuluthfiansyah",
    },
  ];

  return (
    <IdeShell>
      <section id="contact" className="relay">
        <Relay/>
        <div className="relay-address">
          <p className="slug">Adibayu Luthfiansyah Setyawan <span>/ &nbsp; Pontianak</span></p>
          <h1 className="press">{isId?"Kontak":"Contact"}</h1>
          <address>
            <a href={"mailto:"+email} aria-label={t("emailAction")+" "+email}><span>{email}</span> <span aria-hidden="true">↗</span></a>
            <CopyEmail address={email} copy={{label:copy("copy"),done:copy("copied"),error:copy("copyError")}} />
          </address>
          <p>{t("description")}</p>
        </div>
        <nav aria-label={t("profiles")}>
          {profiles.map(profile=><a className="action" key={profile.href} href={profile.href}>{profile.label} ↗</a>)}
        </nav>
      </section>
    </IdeShell>
  );
}
