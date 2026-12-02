import type { Metadata } from "next";
import { FlythroughPage } from "@/components/flythrough/flythrough-page";
import { flythrough } from "@/lib/flythrough";

export const metadata: Metadata = {
  title: { absolute: flythrough.it.meta.title },
  description: flythrough.it.meta.description,
  alternates: { canonical: "/it", languages: { en: "/", it: "/it" } },
};

export default function HomeIt() {
  return <FlythroughPage lang="it" />;
}
