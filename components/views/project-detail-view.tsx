import Link from "next/link";
import { notFound } from "next/navigation";
import { profile, siteUrl } from "@/lib/content";
import { ProjectMedia } from "@/components/project-media";
import { Arrow } from "@/components/arrow";
import { Reveal } from "@/components/reveal";
import { HowItWorks } from "@/components/how-it-works";
import type { Lang } from "@/lib/flythrough";
import { basePath, localized } from "@/lib/i18n";

const copy = {
  en: {
    back: "← All projects",
    private: "Private preview · The project is in progress",
    stack: "Technologies",
    features: "What it does",
    how: "How it works",
    context: "Where it comes from",
    contribution: "My contribution",
    approach: "How the work goes",
    state: "Where it stands",
    next: "Next steps",
    outro: "Do you have a project or an idea to build together?",
    talk: "Let's talk",
  },
  it: {
    back: "← Tutti i progetti",
    private: "Anteprima privata · Il progetto è in lavorazione",
    stack: "Tecnologie del progetto",
    features: "Cosa fa",
    how: "Come funziona",
    context: "Da dove nasce",
    contribution: "Il mio contributo",
    approach: "La direzione del lavoro",
    state: "A che punto è",
    next: "I prossimi passi",
    outro: "Hai un progetto o un’idea da sviluppare insieme?",
    talk: "Parliamone",
  },
};

export function findProject(lang: Lang, slug: string) {
  return localized(lang).projects.find((item) => item.slug === slug);
}

export function ProjectDetailView({ lang, slug }: { lang: Lang; slug: string }) {
  const t = copy[lang];
  const base = basePath(lang);
  const { projectStatus } = localized(lang);
  const project = findProject(lang, slug);
  if (!project) notFound();
  const demo = project.links.find((link) => link.href);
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
    <article className="project-detail shell" lang={lang}>
      <Link className="back-link" href={`${base}/projects`}>
        {t.back}
      </Link>
      <header>
        <p className="section-kicker">
          {project.category} · {projectStatus[project.status]}
        </p>
        <h1>{project.title}</h1>
        <p>{project.summary}</p>
        <div className="detail-actions">
          {demo?.href ? (
            <a className="btn btn-primary" href={demo.href} target="_blank" rel="noopener noreferrer">
              {demo.label}
              <Arrow diagonal />
            </a>
          ) : (
            <span className="detail-note">{t.private}</span>
          )}
          {project.links
            .filter((link) => !link.href)
            .map((link) => (
              <span key={link.label} className="detail-note">
                {link.note}
              </span>
            ))}
        </div>
      </header>
      {project.featured ? (
        <Reveal className="detail-cover">
          <ProjectMedia project={project} priority />
        </Reveal>
      ) : null}
      <div className="detail-content">
        <aside className="detail-aside">
          <p>{t.stack}</p>
          <ul className="stack-list">
            {project.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </aside>
        <div className="detail-sections">
          <Reveal>
            <section>
              <h2>{t.features}</h2>
              <ul>
                {project.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </section>
          </Reveal>
          {project.howItWorks ? (
            <Reveal>
              <section aria-labelledby="how-it-works">
                <h2 id="how-it-works">{t.how}</h2>
                <HowItWorks flow={project.howItWorks} label={t.how} />
              </section>
            </Reveal>
          ) : null}
          <Reveal>
            <section>
              <h2>{t.context}</h2>
              <p>{project.context}</p>
            </section>
          </Reveal>
          <Reveal>
            <section>
              <h2>{t.contribution}</h2>
              <p>{project.contribution}</p>
            </section>
          </Reveal>
          <Reveal>
            <section>
              <h2>{t.approach}</h2>
              <ul>
                {project.approach.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </section>
          </Reveal>
          <Reveal>
            <section className="detail-current-state">
              <h2>{t.state}</h2>
              <p>{project.currentState}</p>
            </section>
          </Reveal>
          <Reveal>
            <section>
              <h2>{t.next}</h2>
              <ul>
                {project.nextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </section>
          </Reveal>
          <div className="detail-outro">
            <p>{t.outro}</p>
            <Link className="quiet-link" href={`${base || "/"}#contact-now`}>
              {t.talk}
              <Arrow diagonal />
            </Link>
          </div>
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
