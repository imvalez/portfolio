import { siteUrl } from "@/lib/content";

/** Valerio in the structured data: described once in the layout, pointed at by the pages. */
export const personId = `${siteUrl}/#person`;

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // "<" escaped: a "</script>" in a text must not close the tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replaceAll("<", "\\u003c") }}
    />
  );
}
