import type { Metadata } from "next";
import { projects } from "@/lib/content";
import { ProjectDetailView, findProject } from "@/components/views/project-detail-view";
import { pageMetadata } from "@/lib/page-metadata";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = findProject("en", slug);
  if (!project) return {};
  return pageMetadata({
    title: project.title,
    description: project.summary,
    path: `/projects/${slug}`,
    type: "article",
    lang: "en",
    image: { path: `/og/en/${slug}`, alt: `${project.title}: ${project.category}` },
    languages: { en: `/projects/${slug}`, it: `/it/projects/${slug}` },
  });
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  return <ProjectDetailView lang="en" slug={slug} />;
}
