import type { Metadata } from "next";
import { ProjectsView, projectsCopy } from "@/components/views/projects-view";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: projectsCopy.it.title,
  description: projectsCopy.it.description,
  path: "/it/projects",
  lang: "it",
  languages: { en: "/projects", it: "/it/projects" },
});

export default function ProjectsPage() {
  return <ProjectsView lang="it" />;
}
