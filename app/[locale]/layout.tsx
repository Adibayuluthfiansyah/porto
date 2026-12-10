import type { Metadata } from "next";
import localFont from "next/font/local";
import "../globals.css";
import Script from "next/script";
import { NextIntlClientProvider, type AbstractIntlMessages } from "next-intl";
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

const materialSymbols = localFont({
  src: "../fonts/MaterialSymbolsOutlined.woff2",
  variable: "--font-material-symbols",
  display: "block",
  adjustFontFallback: false,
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
  const { header, tabs, explorer, tree, status } = ide as AbstractIntlMessages;
  const gaId = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS;

  return (
    <html lang={locale} className="dark" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#0c0e12" />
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
        className={`${jetbrainsMono.variable} ${materialSymbols.variable} bg-background font-sans text-foreground antialiased`}
      >
        <NextIntlClientProvider messages={{ ide: { header, tabs, explorer, tree, status } }}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
