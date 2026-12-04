/** Props of every page and layout under app/[lang]. */
export type LangProps = { params: Promise<{ lang: "en" | "it" }> };

/** The address the visitor sees. While prerendering, English pages still carry the internal /en (next.config.ts). */
export function publicPath(pathname: string) {
  return pathname.replace(/^\/en(?=\/|$)/, "") || "/";
}

/* Language of a page from its path: English by default, Italian under /it. */

export function pageLang(pathname: string): "en" | "it" {
  return pathname === "/it" || pathname.startsWith("/it/") ? "it" : "en";
}

/** The same page in the other language. */
export function otherLangPath(pathname: string) {
  if (pageLang(pathname) === "it") return pathname.slice(3) || "/";
  return pathname === "/" ? "/it" : `/it${pathname}`;
}
