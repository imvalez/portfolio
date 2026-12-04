import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/arrow";
import { ClosingContact } from "@/components/flythrough/closing-contact";
import { Loader } from "@/components/experience/loader";
import { FlyStage } from "@/components/flythrough/fly-stage";
import { flythrough, type Lang } from "@/lib/flythrough";
import { Reveal } from "@/components/reveal";
import { HowItWorks } from "@/components/how-it-works";
import { localized } from "@/lib/i18n";

/* station id -> project slug, for the "how it works" steps kept with the project copy */
const projectSlugs: Record<string, string> = { pdm: "hrm-gestionale", matchpro: "matchpro", coach: "fitness-intelligence" };

/**
 * Home as one scroll-driven camera ride. Every text is server-rendered HTML;
 * the canvas behind it is decoration only. Each `data-fly-stop` section is one
 * camera keyframe (intro, three projects, about, contact): keep them in sync
 * with STOPS in fly-scene.tsx.
 */
export function FlythroughPage({ lang }: { lang: Lang }) {
  const copy = flythrough[lang];
  const { intro, about, contact } = copy;
  const { projects } = localized(lang);
  const cvHref = `/cv/valerio-bottari-cv-${lang}.pdf`;

  return (
    <div className="fly" lang={lang}>
      <Loader lang={lang} />
      <FlyStage
        screens={copy.stations.map((s) => ({ src: s.texture, accent: s.accent, extras: s.extras.map((x) => x.texture) }))}
      />

      <section className="fly-section fly-intro" data-fly-stop aria-labelledby="fly-title">
        <div className="shell fly-intro-inner">
          <Reveal>
          <p className="fly-kicker" data-fly-text>
            <span className="status-dot" />
            {intro.kicker}
          </p>
          <h1 id="fly-title" data-fly-text>
            <span className="fly-name">{intro.name}</span>
            <span className="fly-role">{intro.role}</span>
          </h1>
          <p className="fly-lead" data-fly-text>{intro.lead}</p>
          <p className="fly-method" data-fly-text>{intro.method}</p>
          <ul className="fly-facts" data-fly-text>
            {intro.facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
          <div className="fly-actions" data-fly-text>
            <Link href={`#${copy.stations[0].id}`} className="btn btn-primary">
              {intro.cta}
              <Arrow />
            </Link>
            <a className="btn btn-secondary" href={cvHref} download>
              {copy.cvDownload}
            </a>
            <Link href={copy.other.href} className="quiet-link" hrefLang={copy.other.href === "/" ? "en" : "it"}>
              {copy.other.label}
            </Link>
          </div>
          <p className="fly-hint" aria-hidden="true" data-fly-text>
            {intro.hint} ↓
          </p>
          <p className="fly-fallback-note">{copy.fallbackNote}</p>
          </Reveal>
        </div>
      </section>

      {copy.stations.map((station, index) => {
        const flow = projects.find((project) => project.slug === projectSlugs[station.id])?.howItWorks;
        return (
        <section
          key={station.id}
          id={station.id}
          className="fly-section fly-station"
          data-fly-stop
          aria-labelledby={`${station.id}-title`}
          style={{ "--fly-accent": station.accent } as React.CSSProperties}
        >
          <div className="shell fly-station-inner">
            <figure className="fly-figure">
              <Image
                src={station.image.src}
                alt={station.image.alt}
                width={station.image.width}
                height={station.image.height}
                sizes="(max-width: 900px) 100vw, 50vw"
                priority={index === 0}
              />
              <div className="fly-thumbs">
                {station.extras.map((screen) => (
                  <a key={screen.src} href={screen.src}>
                    <Image src={screen.src} alt={screen.alt} width={screen.width} height={screen.height} sizes="(max-width: 900px) 50vw, 25vw" />
                  </a>
                ))}
              </div>
            </figure>
            <article className="fly-card" data-fly-text>
              <Reveal>
              <p className="fly-card-kicker">{station.kicker}</p>
              <h2 id={`${station.id}-title`}>{station.title}</h2>
              <p className="fly-card-lead">{station.lead}</p>
              {station.blocks.map((block) => (
                <div className="fly-block" key={block.label}>
                  <h3>{block.label}</h3>
                  <p>{block.text}</p>
                </div>
              ))}
              <ul className="fly-proof">
                {station.proof.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
              {flow ? <HowItWorks flow={flow} label={copy.flow} compact /> : null}
              <ul className="fly-stack" aria-label="Stack">
                {station.stack.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="fly-status">{station.status}</p>
              <div className="fly-links">
                {station.links.map((link) =>
                  link.href?.startsWith("/") ? (
                    <Link key={link.label} className="quiet-link" href={link.href}>
                      {link.label}
                      <Arrow />
                    </Link>
                  ) : link.href ? (
                    <a key={link.label} className="quiet-link" href={link.href} target="_blank" rel="noopener noreferrer">
                      {link.label}
                      <Arrow diagonal />
                    </a>
                  ) : (
                    <span key={link.label} className="fly-note">
                      {link.label}: {link.note}
                    </span>
                  ),
                )}
              </div>
              </Reveal>
            </article>
          </div>
        </section>
        );
      })}

      <section className="fly-section fly-about" data-fly-stop aria-labelledby="about-title">
        <div className="shell">
          <div className="fly-panel" data-fly-text>
            <Reveal>
              <p className="fly-card-kicker">{about.kicker}</p>
              <h2 id="about-title">{about.title}</h2>
              <p className="fly-card-lead">{about.lead}</p>
              {about.items.map((item) => (
                <div className="closing-row" key={item.label}>
                  <h3>{item.label}</h3>
                  <p>{item.text}</p>
                </div>
              ))}
              <p className="fly-card-lead">{about.closing}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="fly-section fly-contact" id="contact-now" data-fly-stop aria-labelledby="contact-title">
        <ClosingContact lang={lang} contact={contact} cvHref={cvHref} cvLabel={copy.cvDownload} />
      </section>
    </div>
  );
}
