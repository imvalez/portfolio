"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Reveal } from "@/components/reveal";
import { profile } from "@/lib/content";
import { pageLang } from "@/lib/lang-path";
import "@/styles/closing.css";

const labels = {
  en: { base: "", site: "Site", home: "Home", projects: "Projects", resume: "Path and résumé", contact: "Contact", legal: "Legal", cookie: "Cookies", top: "Back to top", credit: "Built with React, TypeScript and Next.js." },
  it: { base: "/it", site: "Sito", home: "Home", projects: "Progetti", resume: "Percorso e CV", contact: "Contatti", legal: "Note legali", cookie: "Cookie", top: "Torna su", credit: "Fatto con React, TypeScript e Next.js." },
};

export function SiteFooter() {
  const lang = pageLang(usePathname());
  const t = labels[lang];
  return (
    <footer className="site-footer" lang={lang}>
      <div className="shell">
        <Reveal className="footer-grid">
          <p className="footer-name" translate="no">
            Valerio <em>Bottari</em>
          </p>
          <nav aria-labelledby="footer-site">
            <h2 id="footer-site">{t.site}</h2>
            <Link href={t.base || "/"}>{t.home}</Link>
            <Link href={`${t.base}/projects`}>{t.projects}</Link>
            <Link href={`${t.base}/resume`}>{t.resume}</Link>
          </nav>
          <nav aria-labelledby="footer-contact">
            <h2 id="footer-contact">{t.contact}</h2>
            <a href={`mailto:${profile.email}`}>Email</a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          </nav>
          <nav aria-labelledby="footer-legal">
            <h2 id="footer-legal">{t.legal}</h2>
            <Link href={`${t.base}/privacy`}>Privacy</Link>
            <Link href={`${t.base}/cookie-policy`}>{t.cookie}</Link>
          </nav>
        </Reveal>
        <div className="footer-end">
          <p>© {new Date().getFullYear()} Valerio Bottari · Palermo</p>
          <p>{t.credit}</p>
          <a className="to-top" href="#top">{t.top} <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
