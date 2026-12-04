import type { Metadata } from "next";
import { FlythroughPage } from "@/components/flythrough/flythrough-page";
import { flythrough } from "@/lib/flythrough";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: flythrough.it.meta.title,
  absoluteTitle: true,
  description: flythrough.it.meta.description,
  path: "/it",
  lang: "it",
  languages: { en: "/", it: "/it" },
});

export default function HomeIt() {
  return <FlythroughPage lang="it" />;
}
