import type { Metadata } from "next";
import { profile, siteUrl } from "@/lib/content";

export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  lang = "it",
  languages,
  image,
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  lang?: "en" | "it";
  /** paths of the same page in each language, e.g. { en: "/resume", it: "/it/resume" } */
  languages?: { en: string; it: string };
  /** own 1200x630 preview image; without it the site-wide cards */
  image?: { path: string; alt: string };
}): Metadata {
  const url = new URL(path, siteUrl).href;
  const socialTitle = `${title} | ${profile.name}`;
  const alt = image?.alt ?? profile.name;
  return {
    title,
    description,
    alternates: { canonical: url, ...(languages ? { languages } : {}) },
    openGraph: {
      title: socialTitle,
      description,
      url,
      type,
      locale: lang === "en" ? "en_GB" : "it_IT",
      siteName: `${profile.name} Portfolio`,
      images: [{ url: new URL(image?.path ?? "/opengraph-image", siteUrl).href, width: 1200, height: 630, alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [{ url: new URL(image?.path ?? "/twitter-image", siteUrl).href, alt }],
    },
  };
}
