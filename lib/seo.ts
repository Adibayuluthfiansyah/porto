import type { Metadata } from "next";
import { routing } from "@/i18n/routing";

export const SITE_URL = "https://adibayuluthfiansyah.dev";
export const SITE_NAME = "Adibayu Luthfiansyah";

export const indexableRobots: Metadata["robots"] = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-video-preview": -1,
    "max-image-preview": "large",
    "max-snippet": -1,
  },
};

type PageMetadata = {
  locale: string;
  title: string;
  description: string;
  path: string;
  type?: "website" | "profile" | "article";
  image?: string;
  imageAlt?: string;
  ogDescription?: string;
  publishedTime?: string;
  absoluteTitle?: boolean;
};

export function getLocalizedUrls(path: string): Record<string, string> {
  const languages = Object.fromEntries(
    routing.locales.map((locale) => [locale, `${SITE_URL}/${locale}${path}`]),
  );
  return { ...languages, "x-default": `${SITE_URL}/${routing.defaultLocale}${path}` };
}

export function buildPageMetadata({
  locale,
  title,
  description,
  path,
  type = "website",
  image,
  imageAlt,
  ogDescription = description,
  publishedTime,
  absoluteTitle = false,
}: PageMetadata): Metadata {
  const canonical = `${SITE_URL}/${locale}${path}`;
  const imageUrl = new URL(image || `/api/og?locale=${locale}`, SITE_URL).href;
  const portraitAlt = locale === "id"
    ? "Adibayu Luthfiansyah Setyawan, pengembang full-stack di Pontianak, Indonesia"
    : "Adibayu Luthfiansyah Setyawan, full-stack developer in Pontianak, Indonesia";
  const socialImage = { url: imageUrl, alt: image ? imageAlt ?? title : portraitAlt };
  const ogTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;

  return {
    metadataBase: new URL(SITE_URL),
    title: absoluteTitle ? { absolute: title } : title,
    description,
    robots: indexableRobots,
    alternates: {
      canonical,
      languages: getLocalizedUrls(path),
    },
    openGraph: {
      type,
      url: canonical,
      siteName: SITE_NAME,
      locale: locale === "id" ? "id_ID" : "en_US",
      alternateLocale: [locale === "id" ? "en_US" : "id_ID"],
      title: ogTitle,
      description: ogDescription,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      images: [
        {
          ...socialImage,
          secureUrl: imageUrl.startsWith("https://") ? imageUrl : undefined,
          ...(image ? {} : { type: "image/png", width: 1200, height: 630 }),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [socialImage],
    },
  };
}
