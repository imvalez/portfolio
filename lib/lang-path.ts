/* Language of a page from its path: English by default, Italian under /it. */

export function pageLang(pathname: string): "en" | "it" {
  return pathname === "/it" || pathname.startsWith("/it/") ? "it" : "en";
}

/** The same page in the other language. */
export function otherLangPath(pathname: string) {
  if (pageLang(pathname) === "it") return pathname.slice(3) || "/";
  return pathname === "/" ? "/it" : `/it${pathname}`;
}
