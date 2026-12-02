import type { Metadata } from "next";
import { ResumeView, resumeCopy } from "@/components/views/resume-view";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: resumeCopy.en.title,
  description: resumeCopy.en.description,
  path: "/resume",
  lang: "en",
  languages: { en: "/resume", it: "/it/resume" },
});

export default function ResumePage() {
  return <ResumeView lang="en" />;
}
