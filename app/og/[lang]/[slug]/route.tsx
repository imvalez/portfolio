import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { findProject } from "@/components/views/project-detail-view";
import { profile, projects } from "@/lib/content";

type Params = { lang: string; slug: string };

export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return ["en", "it"].flatMap((lang) => projects.map(({ slug }) => ({ lang, slug })));
}

/** Link preview (og:image and twitter:image) of one project page. */
export async function GET(_: Request, { params }: { params: Promise<Params> }) {
  const { lang, slug } = await params;
  const project = findProject(lang === "it" ? "it" : "en", slug)!;
  // Projects without a screenshot in the repo get the title card alone.
  const shot = project.cover
    ? `data:image/jpeg;base64,${await readFile(join(process.cwd(), "public", project.cover.src), "base64")}`
    : null;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: shot ? "flex-start" : "center", alignItems: "center", background: "#080d18", color: "#edf2fa", fontFamily: "sans-serif" }}>
        <div style={{ width: "100%", display: "flex", flexDirection: "column", padding: "34px 60px", gap: 8 }}>
          <div style={{ fontSize: shot ? 54 : 76, lineHeight: 1.1 }}>{project.title}</div>
          <div style={{ fontSize: 26, color: "#b4c1d6" }}>{`${project.category} · ${profile.name}`}</div>
        </div>
        {shot && (
          // eslint-disable-next-line @next/next/no-img-element -- rendered to PNG, not to the DOM
          <img src={shot} alt="" width={1080} height={450} style={{ objectFit: "cover", objectPosition: "top", borderRadius: "16px 16px 0 0" }} />
        )}
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
