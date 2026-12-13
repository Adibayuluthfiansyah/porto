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
        <div className="terminal-window tui-pane max-w-xl">
          <div className="tui-pane-header">
            <span className="font-semibold text-error">404 · ENOENT</span>
          </div>
          <div className="flex flex-col gap-4 p-5 sm:p-8">
            <h1 className="workspace-heading">{t("title")}</h1>
            <p className="max-w-prose font-sans text-base leading-relaxed text-on-surface-variant">
              {t("description")}
            </p>
            <Link
              href="/"
              className="terminal-action mt-2 w-fit"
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
