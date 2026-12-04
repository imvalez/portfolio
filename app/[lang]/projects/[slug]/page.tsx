import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd, personId } from "@/components/json-ld";
import { ProjectDetailView, findProject } from "@/components/views/project-detail-view";
import { projectsCopy } from "@/components/views/projects-view";
import { projects, siteUrl } from "@/lib/content";
import { basePath } from "@/lib/i18n";
import type { Lang } from "@/lib/flythrough";
import { pageMetadata } from "@/lib/page-metadata";

type Props = { params: Promise<{ lang: Lang; slug: string }> };
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const project = findProject(lang, slug);
  if (!project) return {};
  return pageMetadata({
    title: project.title,
    description: project.summary,
    path: `${basePath(lang)}/projects/${slug}`,
    type: "article",
    lang,
    image: { path: `/og/${lang}/${slug}`, alt: `${project.title}: ${project.category}` },
    languages: { en: `/projects/${slug}`, it: `/it/projects/${slug}` },
  });
}

export default async function ProjectDetailPage({ params }: Props) {
  const { lang, slug } = await params;
  const project = findProject(lang, slug);
  if (!project) notFound();
  const list = `${siteUrl}${basePath(lang)}/projects`;
  return (
    <>
      <ProjectDetailView lang={lang} slug={slug} />
      <JsonLd
        data={{
          "@type": "CreativeWork",
          name: project.title,
          description: project.summary,
          url: `${list}/${slug}`,
          inLanguage: lang,
          image: `${siteUrl}/og/${lang}/${slug}`,
          keywords: project.stack.join(", "),
          author: { "@id": personId },
        }}
      />
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: projectsCopy[lang].title, item: list },
            { "@type": "ListItem", position: 2, name: project.title },
          ],
        }}
      />
    </>
  );
}
