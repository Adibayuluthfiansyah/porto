import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import IdeShell from "@/components/ide/IdeShell";

export async function generateMetadata({
  params,
}: {
  params?: Promise<{ locale: string }>;
} = {}): Promise<Metadata> {
  const locale = (await params)?.locale ?? (await getLocale());
  const t = await getTranslations({ locale, namespace: "notFound" });

  return {
    title: "404",
    description: t("description"),
    robots: { index: false, follow: true },
    alternates: { canonical: null },
  };
}

export default function NotFound() {
  const t = useTranslations("notFound");

  return (
    <IdeShell>
      <section className="interruption lost">
        <span className="slug">MORN1NGST4R</span>
        <h1 aria-label={t("label")}><span className="press">4</span><i><span className="sr-only">0</span></i><span className="press">4</span></h1>
        <h2>{t("title")}</h2>
        <p>{t("description")}</p>
        <div className="lost-links">
          <Link className="action" href="/"><span aria-hidden="true">←</span>{t("backHome")}</Link>
          <Link className="action" href="/projects">{t("work")}<span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </IdeShell>
  );
}
