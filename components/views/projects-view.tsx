import Link from "next/link";
import { ProjectCard } from "@/components/project-card";
import { Arrow } from "@/components/arrow";
import { profile } from "@/lib/content";
import type { Lang } from "@/lib/flythrough";
import { basePath, localized } from "@/lib/i18n";
import { projectOrder } from "@/lib/project-gallery";

export const projectsCopy = {
  en: {
    title: "Projects",
    description: "PDM System, MatchPro, the Fitness Intelligence coach and the other projects Valerio Bottari works on.",
    kicker: "Valerio Bottari / Projects",
    heading: "Projects.",
    intro: "Five projects. Each page says first what the project is for and shows one example of use, then how it is built and where I am.",
    github: "GitHub has more experiments and training material.",
    githubLink: "Visit GitHub",
    talk: "Write to me",
  },
  it: {
    title: "Progetti",
    description: "PDM System, MatchPro, il coach Fitness Intelligence e gli altri progetti a cui lavora Valerio Bottari.",
    kicker: "Valerio Bottari / Progetti",
    heading: "Progetti.",
    intro: "Cinque progetti. Ogni pagina dice prima a cosa serve e mostra un esempio d’uso, poi come è fatto e a che punto sono.",
    github: "Su GitHub ci sono altri esperimenti e materiali di formazione.",
    githubLink: "Visita GitHub",
    talk: "Scrivimi",
  },
};

export function ProjectsView({ lang }: { lang: Lang }) {
  const t = projectsCopy[lang];
  const projects = projectOrder.map((slug) => localized(lang).projects.find((project) => project.slug === slug)!);
  return (
    <>
      <div className="shell projects-page" lang={lang}>
        <header className="page-intro">
          <p className="section-kicker">{t.kicker}</p>
          <h1>{t.heading}</h1>
          <p>{t.intro}</p>
        </header>
        <div className="project-list project-list--big">
          {projects.slice(0, 2).map((project, index) => (
            <ProjectCard key={project.slug} project={project} lang={lang} big priority={index === 0} />
          ))}
        </div>
        <div className="project-list">
          {projects.slice(2).map((project) => (
            <ProjectCard key={project.slug} project={project} lang={lang} />
          ))}
        </div>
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
