import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { ProjectsView, projectsCopy } from "@/components/views/projects-view";
import { siteUrl } from "@/lib/content";
import { basePath, localized } from "@/lib/i18n";
import type { LangProps } from "@/lib/lang-path";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata({
    title: projectsCopy[lang].title,
    description: projectsCopy[lang].description,
    path: `${basePath(lang)}/projects`,
    lang,
    languages: { en: "/projects", it: "/it/projects" },
  });
}

export default async function ProjectsPage({ params }: LangProps) {
  const { lang } = await params;
  const url = `${siteUrl}${basePath(lang)}/projects`;
  return (
    <>
      <ProjectsView lang={lang} />
      <JsonLd
        data={{
          "@type": "CollectionPage",
          name: projectsCopy[lang].title,
          description: projectsCopy[lang].description,
          url,
          inLanguage: lang,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: localized(lang).projects.map((project, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: project.title,
              url: `${url}/${project.slug}`,
            })),
          },
        }}
      />
    </>
  );
}
