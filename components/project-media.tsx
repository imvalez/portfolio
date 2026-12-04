import Image from "next/image";
import type { CSSProperties } from "react";
import type { Project } from "@/lib/content";

export function ProjectMedia({
  project,
  image,
  priority = false,
  sizes,
}: {
  project: Project;
  image: { src: string; alt: string; width: number; height: number };
  priority?: boolean;
  sizes: string;
}) {
  return (
    <div className="project-media" style={{ "--project-accent": project.accent } as CSSProperties}>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        priority={priority}
        loading={priority ? "eager" : undefined}
        sizes={sizes}
      />
    </div>
  );
}
