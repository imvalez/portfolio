import Link from "next/link";
import { ProjectCard } from "@/components/project-card";
import { CurrentProjects } from "@/components/current-projects";
import { Arrow } from "@/components/arrow";
import { profile } from "@/lib/content";
import type { Lang } from "@/lib/flythrough";
import { basePath, localized } from "@/lib/i18n";

export const projectsCopy = {
  en: {
    title: "Projects",
    description: "PDM System, MatchPro, the Fitness Intelligence coach and the other projects Valerio Bottari works on.",
    kicker: "Work in the field",
    heading: "Projects.",
    intro: "The management app from my internship, an app for five-a-side football, a training coach built with AI agents and the other projects I am working on.",
    github: "More experiments and training material are on GitHub.",
    githubLink: "Visit GitHub",
    talk: "Let's talk",
  },
  it: {
    title: "Progetti",
    description: "PDM System, MatchPro, il coach Fitness Intelligence e gli altri progetti a cui lavora Valerio Bottari.",
    kicker: "Il lavoro sul campo",
    heading: "Progetti.",
    intro: "Il gestionale del tirocinio, un’app per il calcetto, un coach di allenamento costruito con agenti AI e gli altri lavori che porto avanti.",
    github: "Altri esperimenti e materiali di formazione sono disponibili su GitHub.",
    githubLink: "Visita GitHub",
    talk: "Parliamone",
  },
};

export function ProjectsView({ lang }: { lang: Lang }) {
  const t = projectsCopy[lang];
  const featured = localized(lang).projects.filter((project) => project.featured);
  return (
    <>
      <div className="shell projects-page" lang={lang}>
        <header className="page-intro">
          <p className="section-kicker">{t.kicker}</p>
          <h1>{t.heading}</h1>
          <p>{t.intro}</p>
        </header>
        <div className="featured-projects">
          {featured.map((project, index) => (
            <ProjectCard key={project.slug} project={project} index={index} lang={lang} />
          ))}
        </div>
        <CurrentProjects lang={lang} />
        <div className="github-note">
          <p>{t.github}</p>
          <a className="quiet-link" href={profile.github} target="_blank" rel="noopener noreferrer">
            {t.githubLink}
            <Arrow diagonal />
          </a>
        </div>
      </div>
      <section className="shell projects-contact-cta" lang={lang}>
        <Link className="quiet-link" href={`${basePath(lang) || "/"}#contact-now`}>
          {t.talk}
          <Arrow diagonal />
        </Link>
      </section>
    </>
  );
}
