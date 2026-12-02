"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { pageLang } from "@/lib/lang-path";

const labels = {
  en: { base: "", projects: "Projects", resume: "Path and résumé", contact: "Contact", info: "Site information", cookie: "Cookies", credit: "Personal portfolio, built with care in React and TypeScript." },
  it: { base: "/it", projects: "Progetti", resume: "Percorso e CV", contact: "Contatti", info: "Informazioni sul sito", cookie: "Cookie", credit: "Portfolio personale, costruito con cura in React e TypeScript." },
};

export function SiteFooter() {
  const lang = pageLang(usePathname());
  const t = labels[lang];
  return (
    <footer className="site-footer" lang={lang}>
      <div className="shell footer-content">
        <span className="footer-signature">Valerio Bottari · Palermo</span>
        <nav aria-label={t.info}>
          <Link href={`${t.base}/projects`}>{t.projects}</Link>
          <Link href={`${t.base}/resume`}>{t.resume}</Link>
          <a href="mailto:valeriobottari99@gmail.com">{t.contact}</a>
          <Link href={`${t.base}/privacy`}>Privacy</Link>
          <Link href={`${t.base}/cookie-policy`}>{t.cookie}</Link>
        </nav>
        <span>© {new Date().getFullYear()}</span>
      </div>
      <p className="footer-credit">
        {t.credit}
      </p>
    </footer>
  );
}
