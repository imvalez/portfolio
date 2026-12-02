import type { Metadata } from "next";
import { FlythroughPage } from "@/components/flythrough/flythrough-page";
import { flythrough } from "@/lib/flythrough";

export const metadata: Metadata = {
  title: { absolute: flythrough.en.meta.title },
  description: flythrough.en.meta.description,
  alternates: { canonical: "/", languages: { en: "/", it: "/it" } },
};

export default function Home() {
  return <FlythroughPage lang="en" />;
}
