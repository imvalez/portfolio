"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { pageLang } from "@/lib/lang-path";

const copy = {
  en: { kicker: "Page not found", title: "Nothing to see here.", body: "Head back home, or go look at the projects.", home: "Back to home", projects: "Explore the projects", base: "" },
  it: { kicker: "Pagina non trovata", title: "Qui non c’è niente.", body: "Torna alla home o guarda i progetti.", home: "Torna alla home", projects: "Guarda i progetti", base: "/it" },
};

/** One static page for every unknown address: its language is known only in the browser. */
export function NotFoundView() {
  const lang = pageLang(usePathname());
  const t = copy[lang];
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return (
    <section className="section shell" lang={lang} aria-labelledby="not-found-title">
      <div className="card legal">
        <p className="section-kicker">{t.kicker}</p>
        <h1 id="not-found-title">{t.title}</h1>
        <p>{t.body}</p>
        <div className="hero-actions">
          <Link className="btn btn-primary" href={t.base || "/"}>
            {t.home}
          </Link>
          <Link className="btn btn-secondary" href={`${t.base}/projects`}>
            {t.projects}
          </Link>
        </div>
      </div>
    </section>
  );
}
