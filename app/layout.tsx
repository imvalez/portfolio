import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "@/styles/experience.css";
import { Cursor } from "@/components/experience/cursor";
import { Micro } from "@/components/experience/micro";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ScrollProgress } from "@/components/scroll-progress";
import { profile, siteUrl } from "@/lib/content";

const heading = localFont({
  src: "../public/fonts/geist-latin.woff2",
  variable: "--font-heading",
  weight: "100 900",
  display: "swap",
});

const body = localFont({
  src: "../public/fonts/geist-latin.woff2",
  variable: "--font-body",
  weight: "100 900",
  display: "swap",
});

const mono = localFont({
  src: "../public/fonts/geist-mono-latin.woff2",
  variable: "--font-mono",
  weight: "100 900",
  display: "swap",
});

const editorial = localFont({
  src: [
    { path: "../public/fonts/instrument-serif-latin.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/instrument-serif-italic-latin.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-editorial",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Valerio Bottari | Junior Full-stack Developer",
    template: "%s | Valerio Bottari",
  },
  description: profile.siteDescription,
  keywords: [
    "Valerio Bottari",
    "Portfolio",
    "Progetti web",
    "Palermo",
    "React",
    "TypeScript",
    "Sviluppo software",
  ],
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  publisher: profile.name,
  applicationName: "Valerio Bottari Portfolio",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/favicon.ico",
    apple: "/brand/monogram.png",
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: siteUrl,
    title: "Valerio Bottari | Junior Full-stack Developer",
    description: profile.siteDescription,
    siteName: "Valerio Bottari Portfolio",
    images: [
      {
        url: new URL("/opengraph-image", siteUrl).href,
        width: 1200,
        height: 630,
        alt: profile.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Valerio Bottari | Junior Full-stack Developer",
    description: profile.siteDescription,
    images: [
      { url: new URL("/twitter-image", siteUrl).href, alt: profile.name },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "technology",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#080d18",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        name: profile.name,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Palermo",
          addressCountry: "IT",
        },
        email: profile.email,
        url: siteUrl,
        sameAs: [profile.github, profile.linkedin],
      },
      {
        "@type": "WebSite",
        name: "Valerio Bottari Portfolio",
        url: siteUrl,
        inLanguage: ["en", "it"],
      },
    ],
  };

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body
        className={`${heading.variable} ${body.variable} ${mono.variable} ${editorial.variable}`}
      >
        <ScrollProgress />
        <Cursor />
        <Micro />
        <SiteHeader />
        <main className="page-fade" id="main-content">
          {children}
        </main>
        <SiteFooter />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd),
          }}
        />
      </body>
    </html>
  );
}
