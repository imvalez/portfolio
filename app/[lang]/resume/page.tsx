import type { Metadata } from "next";
import { JsonLd, personId } from "@/components/json-ld";
import { ResumeView, resumeCopy } from "@/components/views/resume-view";
import { siteUrl } from "@/lib/content";
import { basePath } from "@/lib/i18n";
import type { LangProps } from "@/lib/lang-path";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata({
    title: resumeCopy[lang].title,
    description: resumeCopy[lang].description,
    path: `${basePath(lang)}/resume`,
    lang,
    languages: { en: "/resume", it: "/it/resume" },
  });
}

export default async function ResumePage({ params }: LangProps) {
  const { lang } = await params;
  return (
    <>
      <ResumeView lang={lang} />
      <JsonLd
        data={{
          "@type": "ProfilePage",
          name: resumeCopy[lang].title,
          description: resumeCopy[lang].description,
          url: `${siteUrl}${basePath(lang)}/resume`,
          inLanguage: lang,
          mainEntity: { "@id": personId },
        }}
      />
    </>
  );
}
