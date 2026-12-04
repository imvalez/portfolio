import type { Metadata, Viewport } from "next";
import { profile, siteUrl } from "@/lib/content";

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
    apple: "/brand/icon-180.png",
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

/** Only the shared metadata: <html> is in SiteShell, so each language (and the 404 page) sets its own lang. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
