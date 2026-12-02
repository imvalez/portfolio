"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { pageLang, otherLangPath } from "@/lib/lang-path";

const labels = {
  en: { home: "/", base: "", projects: "Projects", resume: "Résumé", contact: "Contact", write: "Write to me ↗", homeLabel: "Go to the home page", nav: "Main navigation", mobileNav: "Mobile navigation", other: "IT" },
  it: { home: "/it", base: "/it", projects: "Progetti", resume: "CV", contact: "Contatti", write: "Scrivimi ↗", homeLabel: "Vai alla home", nav: "Navigazione principale", mobileNav: "Navigazione mobile", other: "EN" },
};

export function SiteHeader() {
  const pathname = usePathname();
  const lang = pageLang(pathname);
  const t = labels[lang];
  const onHome = pathname === t.home;
  const contactHref = onHome ? "#contact-now" : `${t.home}#contact-now`;
  const switchLang = { href: otherLangPath(pathname), hrefLang: lang === "en" ? "it" : "en" };
  const navItems = [
    { href: t.home, label: "Home" },
    { href: `${t.base}/projects`, label: t.projects },
    { href: `${t.base}/resume`, label: t.resume },
  ];

  return (
    <header className="site-header" lang={lang}>
      <div className="shell header-content">
        <Link className="brand" href={t.home} aria-label={t.homeLabel}>
          <span className="brand-mark" aria-hidden="true">
            vb.
          </span>
          Valerio Bottari
        </Link>

        <nav className="header-nav" aria-label={t.nav}>
          {navItems.map((item) => {
            const isActive =
              item.href === t.home ? onHome : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
          <Link href={contactHref}>{t.contact}</Link>
          <Link href={switchLang.href} hrefLang={switchLang.hrefLang}>{t.other}</Link>
        </nav>

        <div className="header-cta">
          <Link className="btn btn-small btn-secondary" href={contactHref}>
            {t.write}
          </Link>
        </div>
      </div>

      <nav className="shell mobile-nav" aria-label={t.mobileNav}>
        {navItems.map((item) => {
          const isActive =
            item.href === t.home ? onHome : pathname.startsWith(item.href);

          return (
            <Link
              key={`mobile-${item.href}`}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
        <Link href={contactHref}>{t.contact}</Link>
        <Link href={switchLang.href} hrefLang={switchLang.hrefLang}>{t.other}</Link>
      </nav>
    </header>
  );
}
