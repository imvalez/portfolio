import Image from "next/image";
import type { CSSProperties } from "react";
import type { Project } from "@/lib/content";

export function ProjectMedia({
  project,
  priority = false,
}: {
  project: Project;
  priority?: boolean;
}) {
  return (
    <div
      className={`project-media project-media--${project.slug}`}
      style={{ "--project-accent": project.accent } as CSSProperties}
    >
      {project.cover ? (
        <Image
          src={project.cover.src}
          alt={project.cover.alt}
          width={project.cover.width}
          height={project.cover.height}
          priority={priority}
          loading={priority ? "eager" : undefined}
          sizes="(max-width: 760px) 90vw, 55vw"
        />
      ) : (
        <div className="project-identity" aria-hidden="true">
          <span className="identity-symbol">
            {project.slug === "matchpro" ? "✳" : "pdm"}
          </span>
          <span>{project.title}</span>
          <small>{project.category}</small>
        </div>
      )}
    </div>
  );
}
