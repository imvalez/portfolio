import { SiteShell } from "@/components/site-shell";

export function generateStaticParams() {
  return [{ lang: "en" }, { lang: "it" }];
}

/** English has no prefix in the address: next.config.ts serves app/[lang] with lang "en" there. */
export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  return <SiteShell lang={(await params).lang}>{children}</SiteShell>;
}
