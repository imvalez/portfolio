import { LegalView, legalMetadata } from "@/components/views/legal-view";

export const metadata = legalMetadata("privacy", "en");

export default function Page() {
  return <LegalView page="privacy" lang="en" />;
}
