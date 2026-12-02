"use client";

import Link from "next/link";
import { basePath, localized } from "@/lib/i18n";
import type { Lang } from "@/lib/flythrough";
import { Arrow } from "@/components/arrow";
import { Reveal } from "@/components/reveal";

const copy = {
  en: {
    kicker: "In progress",
    title: "The other projects in progress.",
    description: "Sito Vivo, for local businesses, and a portfolio for a tattoo artist: two different directions, same method.",
  },
  it: {
    kicker: "In cantiere",
    title: "Gli altri progetti in cantiere.",
    description: "Sito Vivo, per le attività locali, e un portfolio per una tattoo artist: due direzioni diverse, stesso metodo.",
  },
};

export function CurrentProjects({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const { projects, projectStatus } = localized(lang);
  const currentProjects = projects.filter((project) => !project.featured);
  return (
    <section
      className="section shell current-section"
      id="altri-lavori"
      aria-labelledby="current-title"
    >
      <Reveal className="section-heading">
        <div>
          <p className="section-kicker">
            <span className="act-kicker">04</span> {t.kicker}
          </p>
          <h2 id="current-title">{t.title}</h2>
        </div>
        <p>{t.description}</p>
      </Reveal>
      <div className="current-list">
        {currentProjects.map((project, index) => (
          <Reveal className="current-row" key={project.slug} delay={index * 0.05}>
            <Link
              className="current-project"
              href={`${basePath(lang)}/projects/${project.slug}`}
            >
              <span
                className="current-symbol"
                style={{ color: project.accent }}
                aria-hidden="true"
              >
                {["SV", "FI", "MC"][index]}
              </span>
              <div className="current-project-name">
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
              </div>
              <span className="current-project-state">
                {projectStatus[project.status]}
              </span>
              <Arrow diagonal />
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
