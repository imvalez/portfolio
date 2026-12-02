import type { MetadataRoute } from "next";
import { projects, siteUrl } from "@/lib/content";

const LAST_MODIFIED = new Date("2026-11-29T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    { path: "", priority: 1 },
    { path: "/projects", priority: 0.8 },
    { path: "/resume", priority: 0.8 },
    ...projects.map((project) => ({ path: `/projects/${project.slug}`, priority: 0.7 })),
  ];
  // English at the root, Italian under /it
  return paths.flatMap(({ path, priority }) =>
    [path, `/it${path}`].map((localized) => ({
      url: `${siteUrl}${localized}`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly" as const,
      priority,
      alternates: { languages: { en: `${siteUrl}${path}`, it: `${siteUrl}/it${path}` } },
    })),
  );
}
