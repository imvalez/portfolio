import type { Metadata } from "next";
import { FlythroughPage } from "@/components/flythrough/flythrough-page";
import { flythrough } from "@/lib/flythrough";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: flythrough.en.meta.title,
  absoluteTitle: true,
  description: flythrough.en.meta.description,
  path: "/",
  lang: "en",
  languages: { en: "/", it: "/it" },
});

export default function Home() {
  return <FlythroughPage lang="en" />;
}
