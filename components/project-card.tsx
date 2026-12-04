import Link from "next/link";
import type { CSSProperties } from "react";
import type { Project } from "@/lib/content";
import type { Lang } from "@/lib/flythrough";
import { basePath, localized } from "@/lib/i18n";
import { imageOf } from "@/lib/project-gallery";
import { ProjectMedia } from "@/components/project-media";
import { Arrow } from "@/components/arrow";
import { Reveal } from "@/components/reveal";

/** One card, one tab stop: the title link is stretched over the whole card (.card-link).
    With `label` it is the "next project" card at the end of a project page. */
export function ProjectCard({
  project,
  lang,
  big = false,
  priority = false,
  label,
}: {
  project: Project;
  lang: Lang;
  big?: boolean;
  priority?: boolean;
  label?: string;
}) {
  const { projectStatus } = localized(lang);
  const href = `${basePath(lang)}/projects/${project.slug}`;
  const en = lang === "en";
  const image = imageOf(project, lang);

  return (
    <Reveal>
      <article
        className={`project-card lit${big ? " project-card--big" : ""}`}
        style={{ "--project-accent": project.accent } as CSSProperties}
      >
        {image ? (
          <ProjectMedia
            project={project}
            image={image}
            priority={priority}
            sizes={big ? "(max-width: 900px) 90vw, 640px" : "(max-width: 900px) 90vw, 400px"}
          />
        ) : null}
        <div className="project-card-copy">
          <div className="project-labels">
            <span className="project-category-mono">{label ?? project.category}</span>
            <span className="project-status">
              <span className="status-dot" />
              {projectStatus[project.status]}
            </span>
          </div>
          <h2 className="project-name">
            <Link className="card-link" href={href}>
              {project.title}
            </Link>
          </h2>
          <p>{project.summary}</p>
          {label ? null : (
            <>
              {project.why ? <p className="project-why">{project.why}</p> : null}
              <ul
                className="stack-list"
                aria-label={`${en ? "Technologies of" : "Tecnologie del progetto"} ${project.title}`}
              >
                {project.stack.slice(0, 3).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </>
          )}
          <span className="project-discover" aria-hidden="true">
            {en ? "See the project" : "Guarda il progetto"}
            <span className="round-arrow">
              <Arrow diagonal />
            </span>
          </span>
        </div>
      </article>
    </Reveal>
  );
}
