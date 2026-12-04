import type { MetadataRoute } from "next";
import { projects, siteUrl } from "@/lib/content";

const LAST_MODIFIED = new Date("2026-11-29T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/projects", "/resume", ...projects.map((project) => `/projects/${project.slug}`)];
  // English at the root, Italian under /it
  return paths.flatMap((path) =>
    [path, `/it${path}`].map((localized) => ({
      url: `${siteUrl}${localized}`,
      lastModified: LAST_MODIFIED,
      alternates: { languages: { en: `${siteUrl}${path}`, it: `${siteUrl}/it${path}`, "x-default": `${siteUrl}${path}` } },
    })),
  );
}
