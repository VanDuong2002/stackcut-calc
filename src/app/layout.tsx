import type { Metadata } from "next";
import Script from "next/script";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { readSiteConfig } from "@/lib/affiliates";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import "./globals.css";

const fontSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export function generateMetadata(): Metadata {
  const config = readSiteConfig();
  const baseUrl = config.baseUrl || "http://localhost:3000";
  return {
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: "/",
    },
    title: {
      default: `${config.siteName} — ${config.tagline}`,
      template: `%s | ${config.siteName}`,
    },
    description:
      "Free, zero-signup 2027 pricing calculators for creators and indie businesses. Compare real annual costs across ClickFunnels, Kajabi, Mailchimp, Kit, Systeme.io, Zapier, Make.com & ElevenLabs.",
    openGraph: {
      type: "website",
      siteName: config.siteName,
      title: `${config.siteName} — Cut Your SaaS & Creator Software Bill`,
      description:
        "Interactive 2027 cost calculators comparing email, funnel, course & AI automation platforms side by side.",
    },
    twitter: {
      card: "summary_large_image",
      title: `${config.siteName} — Cut Your 2027 SaaS Software Bill`,
      description:
        "Free, zero-signup 2027 pricing calculators comparing ClickFunnels, Kajabi, Mailchimp, Kit, Systeme.io, Zapier & Make.com.",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const config = readSiteConfig();
  const gaId = config.gaMeasurementId?.trim() || "";

  return (
    <html lang="en" className={`${fontSans.variable} ${fontMono.variable}`}>
      <body className="min-h-screen font-sans antialiased flex flex-col">
        {gaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${gaId}');`}
            </Script>
          </>
        ) : null}

        <SiteHeader siteName={config.siteName} />
        <main className="flex-1">{children}</main>
        <SiteFooter config={config} />
      </body>
    </html>
  );
}
