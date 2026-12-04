import type { Metadata } from "next";
import { FlythroughPage } from "@/components/flythrough/flythrough-page";
import { JsonLd, personId } from "@/components/json-ld";
import { siteUrl } from "@/lib/content";
import { flythrough } from "@/lib/flythrough";
import { basePath } from "@/lib/i18n";
import type { LangProps } from "@/lib/lang-path";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata({
    title: flythrough[lang].meta.title,
    absoluteTitle: true,
    description: flythrough[lang].meta.description,
    path: basePath(lang) || "/",
    lang,
    languages: { en: "/", it: "/it" },
  });
}

export default async function Home({ params }: LangProps) {
  const { lang } = await params;
  return (
    <>
      <FlythroughPage lang={lang} />
      <JsonLd
        data={{
          "@type": "ProfilePage",
          name: flythrough[lang].meta.title,
          description: flythrough[lang].meta.description,
          url: `${siteUrl}${basePath(lang)}`,
          inLanguage: lang,
          mainEntity: { "@id": personId },
        }}
      />
    </>
  );
}
