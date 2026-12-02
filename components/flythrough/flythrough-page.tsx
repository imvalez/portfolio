import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/arrow";
import { FlyStage } from "@/components/flythrough/fly-stage";
import { flythrough, type Lang } from "@/lib/flythrough";
import { basePath } from "@/lib/i18n";
import { profile } from "@/lib/content";

/**
 * Home as one scroll-driven camera ride. Every text is server-rendered HTML;
 * the canvas behind it is decoration only. Each `data-fly-stop` section is one
 * camera keyframe (intro, three projects, about, contact): keep them in sync
 * with STOPS in fly-scene.tsx.
 */
export function FlythroughPage({ lang }: { lang: Lang }) {
  const copy = flythrough[lang];
  const { intro, about, contact } = copy;

  return (
    <div className="fly" lang={lang}>
      <FlyStage screens={copy.stations.map((s) => ({ src: s.texture, accent: s.accent }))} />

      <section className="fly-section fly-intro" data-fly-stop aria-labelledby="fly-title">
        <div className="shell fly-intro-inner">
          <p className="fly-kicker" data-fly-text>
            <span className="status-dot" />
            {intro.kicker}
          </p>
          <h1 id="fly-title" data-fly-text>
            <span className="fly-name">{intro.name}</span>
            <span className="fly-role">{intro.role}</span>
          </h1>
          <p className="fly-lead" data-fly-text>{intro.lead}</p>
          <div className="fly-actions" data-fly-text>
            <Link href={`#${copy.stations[0].id}`} className="btn btn-primary">
              {intro.cta}
              <Arrow />
            </Link>
            <Link href={copy.other.href} className="quiet-link" hrefLang={copy.other.href === "/" ? "en" : "it"}>
              {copy.other.label}
            </Link>
          </div>
          <p className="fly-hint" aria-hidden="true" data-fly-text>
            {intro.hint} ↓
          </p>
          <p className="fly-fallback-note">{copy.fallbackNote}</p>
        </div>
      </section>

      {copy.stations.map((station, index) => (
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
            </figure>
            <article className="fly-card" data-fly-text>
              <p className="fly-card-kicker">{station.kicker}</p>
              <h2 id={`${station.id}-title`}>{station.title}</h2>
              <p className="fly-card-lead">{station.lead}</p>
              {station.blocks.map((block) => (
                <div className="fly-block" key={block.label}>
                  <h3>{block.label}</h3>
                  <p>{block.text}</p>
                </div>
              ))}
              <ul className="fly-stack" aria-label="Stack">
                {station.stack.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="fly-status">{station.status}</p>
              <div className="fly-links">
                {station.links.map((link) =>
                  link.href ? (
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
            </article>
          </div>
        </section>
      ))}

      <section className="fly-section fly-about" data-fly-stop aria-labelledby="about-title">
        <div className="shell">
          <div className="fly-panel" data-fly-text>
          <p className="fly-card-kicker">{about.kicker}</p>
          <h2 id="about-title">{about.title}</h2>
          {about.paragraphs.map((text) => (
            <p key={text} className="fly-card-lead">
              {text}
            </p>
          ))}
          <ol className="fly-path">
            {about.path.map((step) => (
              <li key={step.text}>
                <span>{step.period}</span>
                {step.text}
              </li>
            ))}
          </ol>
          </div>
        </div>
      </section>

      <section className="fly-section fly-contact" id="contact-now" data-fly-stop aria-labelledby="contact-title">
        <div className="shell">
          <div className="fly-panel" data-fly-text>
          <p className="fly-card-kicker">{contact.kicker}</p>
          <h2 id="contact-title">{contact.title}</h2>
          <p className="fly-card-lead">{contact.text}</p>
          <div className="fly-actions">
            <a className="btn btn-primary" href={`mailto:${profile.email}`}>
              {contact.email}
              <Arrow diagonal />
            </a>
            <Link className="quiet-link" href={`${basePath(lang)}/resume`}>
              {contact.cv}
              <Arrow />
            </Link>
            <Link className="quiet-link" href={`${basePath(lang)}/projects`}>
              {contact.projects}
              <Arrow />
            </Link>
            <a className="quiet-link" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
              <Arrow diagonal />
            </a>
          </div>
          </div>
        </div>
      </section>
    </div>
  );
}
