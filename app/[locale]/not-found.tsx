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
      <section className="workspace-page">
        <div className="tui-pane max-w-2xl">
          <div className="tui-pane-header">
            <span className="font-semibold text-error">EXIT 404</span>
            <span className="text-outline">ENOENT</span>
          </div>
          <div className="flex flex-col gap-4 p-5 sm:p-8">
            <p className="font-mono text-xs text-error">~ $ {t("label")}</p>
            <h1 className="workspace-heading">{t("title")}</h1>
            <p className="max-w-prose font-sans text-base leading-relaxed text-on-surface-variant">
              {t("description")}
            </p>
            <Link
              href="/"
              className="mt-2 inline-flex min-h-11 w-fit items-center gap-2 border border-primary bg-primary/10 px-4 font-mono text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-on-primary"
            >
              <span>&lt;-</span>
              <span>{t("backHome")}</span>
            </Link>
          </div>
        </div>
      </section>
    </IdeShell>
  );
}
