import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { profile, siteUrl } from "@/lib/content";
import { ProjectMedia } from "@/components/project-media";
import { ProjectCard } from "@/components/project-card";
import { Arrow } from "@/components/arrow";
import { Reveal } from "@/components/reveal";
import { HowItWorks } from "@/components/how-it-works";
import type { Lang } from "@/lib/flythrough";
import { basePath, localized } from "@/lib/i18n";
import { imageOf, isPortrait, projectOrder, shotsOf } from "@/lib/project-gallery";

const copy = {
  en: {
    back: "← All projects",
    private: "Private preview · Still working on it",
    screens: "See the screens",
    screensLabel: "Screens of the project",
    problem: "The problem",
    example: "An example",
    features: "What it does",
    contribution: "What I did",
    built: "How it is built",
    how: "How it works",
    approach: "How I set it up",
    stack: "Technologies",
    state: "The result, so far",
    next: "What’s missing",
    nextProject: "Next project",
    all: "All projects",
    home: "Back to home",
    outro: "Hiring a junior? Let’s talk.",
    talk: "Write to me",
  },
  it: {
    back: "← Tutti i progetti",
    private: "Anteprima privata · Ci sto ancora lavorando",
    screens: "Guarda le schermate",
    screensLabel: "Schermate del progetto",
    problem: "Il problema",
    example: "Un esempio",
    features: "Cosa fa",
    contribution: "Cosa ho fatto io",
    built: "Come è costruito",
    how: "Come funziona",
    approach: "Come l’ho impostato",
    stack: "Tecnologie",
    state: "Il risultato, a oggi",
    next: "Cosa manca",
    nextProject: "Progetto successivo",
    all: "Tutti i progetti",
    home: "Torna alla home",
    outro: "Vi serve un junior? Parliamone.",
    talk: "Scrivimi",
  },
};

export function findProject(lang: Lang, slug: string) {
  return localized(lang).projects.find((item) => item.slug === slug);
}

export function ProjectDetailView({ lang, slug }: { lang: Lang; slug: string }) {
  const t = copy[lang];
  const base = basePath(lang);
  const { projectStatus, projects } = localized(lang);
  const project = findProject(lang, slug);
  if (!project) notFound();
  const demo = project.links.find((link) => link.href);
  const notes = project.links.filter((link) => !link.href);
  const shots = shotsOf(slug, lang);
  const phones = shots.length > 0 && isPortrait(shots[0]);
  const image = imageOf(project, lang);
  // an app seen on a phone: its first screen stands in front of the cover
  const front = project.cover && phones ? shots[0] : null;
  const nextSlug = projectOrder[(projectOrder.indexOf(slug) + 1) % projectOrder.length];
  const next = projects.find((item) => item.slug === nextSlug)!;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.summary,
    url: `${siteUrl}${base}/projects/${project.slug}`,
    inLanguage: lang,
    author: { "@type": "Person", name: profile.name },
  };

  return (
    <article
      className="project-detail shell"
      lang={lang}
      style={{ "--project-accent": project.accent } as CSSProperties}
    >
      <Link className="back-link" href={`${base}/projects`}>
        {t.back}
      </Link>
      <header className={`detail-head${image ? "" : " detail-head--plain"}`}>
        <div className="detail-copy">
          <p className="section-kicker">
            {project.category} · {projectStatus[project.status]}
          </p>
          <h1>{project.title}</h1>
          <p>{project.summary}</p>
        </div>
        <div className="detail-actions">
          {demo?.href ? (
            <a className="btn btn-primary" href={demo.href} target="_blank" rel="noopener noreferrer">
              {demo.label}
              <Arrow diagonal />
            </a>
          ) : shots.length ? (
            <a className="btn btn-primary" href="#schermate">
              {t.screens}
              <Arrow />
            </a>
          ) : null}
          {!demo && !notes.length ? <span className="detail-note">{t.private}</span> : null}
          {notes.map((link) => (
            <span key={link.label} className="detail-note">
              {link.note}
            </span>
          ))}
        </div>
        {image ? (
          <div className="detail-hero">
            <ProjectMedia project={project} image={image} priority sizes="(max-width: 900px) 90vw, 640px" />
            {front ? (
              <Image
                className="detail-phone"
                src={front.src}
                alt={front.alt}
                width={front.width}
                height={front.height}
                priority
                sizes="(max-width: 900px) 25vw, 170px"
              />
            ) : null}
          </div>
        ) : null}
      </header>

      {project.glance?.length ? (
        <Reveal>
          <dl className="glance detail-block">
            {project.glance.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      ) : null}

      <Reveal>
        <section className="detail-problem detail-block">
          <h2 className="detail-label">{t.problem}</h2>
          <p>{project.context}</p>
        </section>
      </Reveal>

      {project.example || shots.length ? (
        <section
          className={`detail-example detail-block${phones ? " detail-example--phones" : ""}${shots.length ? "" : " detail-example--solo"}`}
        >
          {project.example ? (
            <Reveal className="detail-steps">
              <h2 className="detail-label">{t.example}</h2>
              <h3>{project.example.title}</h3>
              <ol className="steps">
                {project.example.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </Reveal>
          ) : null}
          {shots.length ? (
            <div className="detail-screens" id="schermate" role="group" aria-label={t.screensLabel} tabIndex={phones ? 0 : undefined}>
              <ul className={`shots${phones ? " shots--phones" : ""}`}>
                {shots.map((shot) => (
                  <li key={shot.src} className={isPortrait(shot) ? undefined : "shot-wide"}>
                    <figure>
                      <Image
                        src={shot.src}
                        alt={shot.alt}
                        width={shot.width}
                        height={shot.height}
                        loading="lazy"
                        sizes={phones ? "(max-width: 700px) 62vw, 230px" : "(max-width: 900px) 90vw, 700px"}
                      />
                      <figcaption>{shot.caption}</figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      <Reveal>
        <section className="detail-block">
          <h2>{t.features}</h2>
          <ul className="feature-grid">
            {project.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </section>
      </Reveal>

      <Reveal>
        <section className="detail-contribution lit detail-block">
          <h2 className="detail-label">{t.contribution}</h2>
          <p>{project.contribution}</p>
        </section>
      </Reveal>

      <Reveal>
        <section className="detail-block">
          <h2>{t.built}</h2>
          {project.howItWorks ? <HowItWorks flow={project.howItWorks} label={t.how} /> : null}
          <div className="detail-built">
            <div>
              <h3>{t.approach}</h3>
              <ul>
                {project.approach.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>{t.stack}</h3>
              <ul className="stack-list">
                {project.stack.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <div className="detail-result detail-block">
          <section className="detail-current-state">
            <h2>{t.state}</h2>
            <p>{project.currentState}</p>
          </section>
          {project.nextSteps.length > 0 && (
            <section>
              <h2>{t.next}</h2>
              <ul>
                {project.nextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </Reveal>

      <div className="detail-block">
        <ProjectCard project={next} lang={lang} big label={t.nextProject} />
        <div className="detail-end">
          <Link className="quiet-link" href={`${base}/projects`}>
            {t.all}
            <Arrow />
          </Link>
          <Link className="quiet-link" href={base || "/"}>
            {t.home}
            <Arrow />
          </Link>
        </div>
        <div className="detail-outro">
          <p>{t.outro}</p>
          <Link className="quiet-link" href={`${base || "/"}#contact-now`}>
            {t.talk}
            <Arrow diagonal />
          </Link>
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </article>
  );
}
