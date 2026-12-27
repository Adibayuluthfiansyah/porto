import type { Metadata } from "next";
import localFont from "next/font/local";
import "../globals.css";
import Script from "next/script";
import { NextIntlClientProvider, type AbstractIntlMessages } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { notFound } from "next/navigation";
import TransitionProvider from "@/components/recon/TransitionProvider";

const barlow = localFont({
  src: "../fonts/BarlowCondensed-Black.woff2",
  variable: "--barlow",
  adjustFontFallback: false,
});
const newsreader = localFont({
  src: [
    { path: "../fonts/Newsreader-Italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-newsreader",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});

const jetbrainsMono = localFont({
  src: [
    { path: "../fonts/JetBrainsMono-latin.woff2", weight: "100 800", style: "normal" },
  ],
  variable: "--font-jetbrains-mono",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["monospace"],
});

const hostGrotesk = localFont({
  src: [
    { path: "../fonts/HostGrotesk-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/HostGrotesk-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/HostGrotesk-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../fonts/HostGrotesk-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-host-grotesk",
  display: "swap",
  preload: false,
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: "%s | Adibayu Luthfiansyah",
  },
  authors: [{ name: "Adibayu Luthfiansyah Setyawan" }],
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

  const { ide } = await getMessages({ locale });
  const { header, status } = ide as AbstractIntlMessages;
  const analytics = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS;
  const gaId = analytics && /^G-[A-Z0-9]+$/.test(analytics) ? analytics : undefined;

  return (
    <html lang={locale} className="dark" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#070707" />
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
      </head>
      <body
        suppressHydrationWarning
        className={`${barlow.variable} ${hostGrotesk.variable} ${newsreader.variable} ${jetbrainsMono.variable} bg-recon-bg font-sans text-recon-fg antialiased`}
      >
        <NextIntlClientProvider messages={{ ide: { header, status } }}>
          <TransitionProvider>{children}</TransitionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
