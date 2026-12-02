import type { Metadata } from "next";
import { ResumeView, resumeCopy } from "@/components/views/resume-view";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: resumeCopy.it.title,
  description: resumeCopy.it.description,
  path: "/it/resume",
  lang: "it",
  languages: { en: "/resume", it: "/it/resume" },
});

export default function ResumePage() {
  return <ResumeView lang="it" />;
}
