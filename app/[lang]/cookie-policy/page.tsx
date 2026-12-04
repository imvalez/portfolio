import type { Metadata } from "next";
import { LegalView, legalMetadata } from "@/components/views/legal-view";
import type { LangProps } from "@/lib/lang-path";

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  return legalMetadata("cookie-policy", (await params).lang);
}

export default async function Page({ params }: LangProps) {
  return <LegalView page="cookie-policy" lang={(await params).lang} />;
}
