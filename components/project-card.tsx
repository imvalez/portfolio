import Link from "next/link";
import type { Project } from "@/lib/content";
import type { Lang } from "@/lib/flythrough";
import { basePath, localized } from "@/lib/i18n";
import { ProjectMedia } from "@/components/project-media";
import {
  ProjectArtifact3D,
  type ArtifactKind,
} from "@/components/project-artifact-3d";
import { Arrow } from "@/components/arrow";
import { Reveal } from "@/components/reveal";

const artifactKinds: Partial<Record<string, ArtifactKind>> = {
  "hrm-gestionale": "laptop",
  matchpro: "soccer",
  "fitness-intelligence": "fitness",
  "sito-vivo": "phone",
  "portfolio-tattoo": "art",
};

export function ProjectCard({
  project,
  index = 0,
  priority = false,
  lang,
}: {
  project: Project;
  index?: number;
  priority?: boolean;
  lang: Lang;
}) {
  const kind = artifactKinds[project.slug];
  const { projectStatus } = localized(lang);
  const href = `${basePath(lang)}/projects/${project.slug}`;
  const en = lang === "en";

  return (
    <article
      className={`featured-project ${index % 2 ? "featured-project--reverse" : ""}`}
    >
      <Reveal className="featured-project-image">
        <Link
          href={href}
          aria-label={`${en ? "Discover" : "Scopri"} ${project.title}`}
        >
          <div className="artifact-stage">
            <ProjectMedia project={project} priority={priority} />
            {kind ? (
              <ProjectArtifact3D kind={kind} className="card-artifact" priority={priority} />
            ) : null}
          </div>
        </Link>
      </Reveal>
      <Reveal className="featured-project-copy" delay={0.08}>
        <div className="project-labels">
          <span className="project-category-mono">{project.category}</span>
          <span className="project-status">
            <span className="status-dot" />
            {projectStatus[project.status]}
          </span>
        </div>
        <h3 className="project-name">
          <Link href={href}>{project.title}</Link>
        </h3>
        <p>{project.summary}</p>
        <ul
          className="stack-list"
          aria-label={`${en ? "Technologies of" : "Tecnologie del progetto"} ${project.title}`}
        >
          {project.stack.slice(0, 3).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <Link className="project-discover" href={href}>
          {en ? "Discover the project" : "Scopri il progetto"}
          <span className="round-arrow">
            <Arrow diagonal />
          </span>
        </Link>
      </Reveal>
    </article>
  );
}
