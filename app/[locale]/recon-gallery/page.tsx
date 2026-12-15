import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import IdeShell from "@/components/ide/IdeShell";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "RECON Review Gallery",
  robots: { index: false, follow: false },
};

export default async function ReconGalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (process.env.NODE_ENV !== "development") redirect(`/${locale}/projects`);
  const { default: ReconGalleryClient } =
    await import("@/components/recon/ReconGalleryClient");
  setRequestLocale(locale);

  return (
    <IdeShell>
      <ReconGalleryClient />
    </IdeShell>
  );
}
