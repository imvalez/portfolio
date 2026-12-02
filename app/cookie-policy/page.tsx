import { LegalView, legalMetadata } from "@/components/views/legal-view";

export const metadata = legalMetadata("cookie-policy", "en");

export default function Page() {
  return <LegalView page="cookie-policy" lang="en" />;
}
