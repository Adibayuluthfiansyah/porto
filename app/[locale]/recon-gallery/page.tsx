import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import IdeShell from "@/components/ide/IdeShell";
import ReconGalleryClient from "@/components/recon/ReconGalleryClient";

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
  setRequestLocale(locale);

  return (
    <IdeShell>
      <ReconGalleryClient />
    </IdeShell>
  );
}
