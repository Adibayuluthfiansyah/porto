import type { Metadata } from "next";
import localFont from "next/font/local";
import "../globals.css";
import Script from "next/script";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { notFound } from "next/navigation";

/* Self-hosted so builds never depend on a Google Fonts fetch.
   next/font/google intermittently fails on Turbopack when Google returns
   extensionless /l/font?kit=... URLs (vercel/next.js#99114). */
const jetbrainsMono = localFont({
  src: "../fonts/JetBrainsMono-latin.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: true,
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const ogImage = `${SITE_URL}/api/og?locale=${locale}`;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: "Adibayu Luthfiansyah | Full-Stack Developer",
      template: "%s | Adibayu Luthfiansyah",
    },
    description:
      "I'm a Full-Stack Developer learning cybersecurity and practicing bug hunting. I build web applications with Go, Next.js, and TypeScript.",
    keywords: [
      "Full-Stack Developer",
      "Next.js Developer",
      "TypeScript Developer",
      "Go Developer",
      "Cybersecurity Learning",
      "Bug Hunting",
      "Pontianak Developer",
      "Indonesia Developer",
      "Freelance Full-Stack Developer Indonesia",
      "SaaS Development",
      "E-Commerce Development",
    ],
    authors: [{ name: "Adibayu Luthfiansyah Setyawan" }],
    creator: "Adibayu Luthfiansyah Setyawan",
    publisher: "Adibayu Luthfiansyah Setyawan",
    alternates: {
      canonical: `${SITE_URL}/${locale}`,
      languages: {
        en: `${SITE_URL}/en`,
        id: `${SITE_URL}/id`,
        "x-default": `${SITE_URL}/en`,
      },
    },
    openGraph: {
      type: "website",
      url: `${SITE_URL}/${locale}`,
      siteName: SITE_NAME,
      title: "Adibayu Luthfiansyah, Full-Stack Developer",
      description:
        "I'm a Full-Stack Developer learning cybersecurity and practicing bug hunting. I build web applications with Go, Next.js, and TypeScript.",
      locale: locale === "id" ? "id_ID" : "en_US",
      images: [
        {
          url: ogImage,
          secureUrl: ogImage,
          type: "image/png",
          width: 1200,
          height: 630,
          alt: "Adibayu Luthfiansyah Portfolio",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Adibayu Luthfiansyah, Full-Stack Developer",
      description:
        "I'm a Full-Stack Developer learning cybersecurity and practicing bug hunting. I build web applications with Go, Next.js, and TypeScript.",
      images: [ogImage],
      creator: "@adibayuluthfiansyah",
    },
    verification: {
      google: "ONZuM0_P9Ru2Ghg4oC4o9CHljxECU6MXONQ8qxmiLhE",
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages({ locale });
  const gaId = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS;

  return (
    <html lang={locale} className="dark" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#12131d" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&icon_names=account_tree,alternate_email,arrow_back,arrow_forward,arrow_outward,bolt,chevron_left,chevron_right,close,code,data_object,database,deployed_code,description,draft,error,expand_more,folder,folder_open,fork_right,markdown,menu,menu_book,person_search,picture_as_pdf,schedule,search,terminal,unfold_less,unfold_more,workspace_premium&display=swap"
        />
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="lazyOnload"
            />
            <Script id="google-analytics" strategy="lazyOnload">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
              `}
            </Script>
          </>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: "Adibayu Luthfiansyah Setyawan",
              url: SITE_URL,
              jobTitle: "Full-Stack Developer",
              description:
                "I'm a Full-Stack Developer learning cybersecurity and practicing bug hunting. I build web applications with Go, TypeScript, and Next.js.",
              sameAs: [
                "https://github.com/Adibayuluthfiansyah",
                "https://linkedin.com/in/adibayuluthfiansyah/",
              ],
              knowsAbout: [
                "TypeScript",
                "Next.js",
                "React",
                "Node.js",
                "Go",
                "PostgreSQL",
                "Prisma",
                "AI-Assisted Coding",
              ],
            }),
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className={`${jetbrainsMono.variable} bg-[#12131d] text-[#e2e1f1] transition-colors duration-500 antialiased `}
      >
        <NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
