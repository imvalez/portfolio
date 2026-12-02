import type { Metadata } from "next";
import { ProjectsView, projectsCopy } from "@/components/views/projects-view";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: projectsCopy.en.title,
  description: projectsCopy.en.description,
  path: "/projects",
  lang: "en",
  languages: { en: "/projects", it: "/it/projects" },
});

export default function ProjectsPage() {
  return <ProjectsView lang="en" />;
}
