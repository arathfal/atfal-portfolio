import { ArrowUpRight, GitFork } from "lucide-react";

import { Reveal } from "@/components/ui/reveal";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import type { Project } from "@/types";

export function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  return (
    <Reveal delay={(index % 3) * 0.06} className="h-full">
      <article className="flex h-full flex-col overflow-hidden border border-border bg-surface transition-colors hover:bg-muted/30">
        <div className="relative aspect-2/1 overflow-hidden border-b border-border bg-muted">
          <ResponsiveImage
            src={project.thumbnail}
            alt={`Preview of ${project.title}`}
            fill
            sizes="(min-width: 1152px) 532px, (min-width: 1024px) calc(50vw - 44px), (min-width: 640px) calc(50vw - 36px), calc(100vw - 40px)"
            className="object-cover"
            priority={index < 2}
          />
        </div>

        <div className="flex flex-1 flex-col p-6 sm:p-8">
          <div className="mb-3 flex items-center justify-between gap-4">
            <span className="font-display text-xs tracking-wider text-muted-foreground">
              {String(index + 1).padStart(2, "0")}
            </span>
            {project.featured && (
              <span className="text-xs font-medium tracking-[0.08em] text-primary uppercase">
                Featured
              </span>
            )}
          </div>

          <h2 className="font-display text-xl font-bold tracking-tight">
            {project.title}
          </h2>
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {project.description}
          </p>

          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
            {project.techStack.map((technology) => (
              <li
                key={technology}
                className="border border-border px-3 py-1 font-mono text-xs text-muted-foreground"
              >
                {technology}
              </li>
            ))}
          </ul>

          <div className="mt-auto flex items-center gap-4 pt-8">
            {project.demoUrl && project.status && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                Live demo
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            )}
            {project.demoUrl && !project.status && (
              <span
                className="inline-flex cursor-not-allowed items-center gap-1.5 text-sm font-medium text-muted-foreground"
                aria-disabled="true"
                title="Demo ini sudah tidak dapat diakses"
              >
                Demo unavailable
              </span>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                <GitFork aria-hidden="true" className="size-4" />
                Source
              </a>
            )}
          </div>
        </div>
      </article>
    </Reveal>
  );
}
