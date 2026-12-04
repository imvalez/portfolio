import localFont from "next/font/local";
import "@/app/globals.css";
import "@/styles/experience.css";
import { Cursor } from "@/components/experience/cursor";
import { Micro } from "@/components/experience/micro";
import { JsonLd, personId } from "@/components/json-ld";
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

/** The whole document around a page: <html>, fonts, header, footer. */
export function SiteShell({ lang, children }: { lang: string; children: React.ReactNode }) {
  const jsonLd = {
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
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
    <html lang={lang} data-scroll-behavior="smooth">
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
        <JsonLd data={jsonLd} />
      </body>
    </html>
  );
}
