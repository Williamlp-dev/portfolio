import { ArrowUpRight } from "lucide-react";
import { ProjectVideoPlayer } from "@/components/portfolio/project-video-player";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { TechIcon } from "@/components/ui/tech-icon";
import type { DATA } from "@/data/resume";

type ProjectItem = (typeof DATA.projects)[number];

interface ProjectActionLinksProps {
  url: string;
  githubUrl: string;
  size?: "sm" | "default";
  siteLabel?: string;
  className?: string;
}

export function ProjectActionLinks({
  url,
  githubUrl,
  size = "default",
  siteLabel = "Visitar projeto",
  className = "flex flex-wrap items-center gap-2.5",
}: ProjectActionLinksProps) {
  const hasLiveUrl = Boolean(url);

  return (
    <div className={className}>
      {hasLiveUrl && (
        <Button
          size={size}
          render={
            // biome-ignore lint/a11y/useAnchorContent: Base UI render composition
            <a href={url} target="_blank" rel="noopener noreferrer" />
          }
        >
          <span>{siteLabel}</span>
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Button>
      )}

      {githubUrl && (
        <Button
          size={size}
          variant={hasLiveUrl ? "secondary" : "default"}
          render={
            // biome-ignore lint/a11y/useAnchorContent: Base UI render composition
            <a href={githubUrl} target="_blank" rel="noopener noreferrer" />
          }
        >
          <Icons.github className="size-4" aria-hidden="true" />
          <span>Ver código</span>
          {!hasLiveUrl && (
            <ArrowUpRight className="size-4" aria-hidden="true" />
          )}
        </Button>
      )}
    </div>
  );
}

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
  paused: boolean;
  onOpenTheater: (index: number) => void;
}

export function ProjectCard({
  project,
  index,
  paused,
  onOpenTheater,
}: ProjectCardProps) {
  const mediaFirst = index % 2 === 1;

  return (
    <article className="paper-surface grid grid-cols-1 md:grid-cols-12 items-center gap-6 rounded-2xl bg-card p-4 sm:p-5">
      <ProjectVideoPlayer
        src={project.video}
        title={project.title}
        paused={paused}
        onOpenTheater={() => onOpenTheater(index)}
        className={
          mediaFirst
            ? "md:col-span-7 space-y-3"
            : "md:col-span-7 md:order-2 space-y-3"
        }
      />

      <div
        className={
          mediaFirst
            ? "md:col-span-5 flex flex-col justify-between space-y-5 px-1"
            : "md:col-span-5 md:order-1 flex flex-col justify-between space-y-5 px-1"
        }
      >
        <div className="space-y-3">
          <p className="font-mono text-sm tabular-nums text-muted-foreground">
            {String(index + 1).padStart(2, "0")} · {project.year}
          </p>

          <div className="space-y-1">
            <h3 className="font-heading text-2xl font-semibold text-balance text-foreground">
              {project.title}
            </h3>
            <p className="text-sm font-medium text-muted-foreground">
              {project.subtitle}
            </p>
          </div>

          <p className="text-base leading-relaxed text-pretty text-muted-foreground">
            {project.description}
          </p>

          <ul className="space-y-1.5 pt-1">
            {project.specs.map((spec) => (
              <li
                key={spec}
                className="flex items-center gap-2.5 font-mono text-sm text-foreground"
              >
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-xs bg-accent"
                />
                <span>{spec}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4 pt-1">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            {project.technologies.map((tech) => (
              <span key={tech} className="inline-flex items-center gap-1.5">
                <TechIcon tech={tech} size={15} />
                <span>{tech}</span>
              </span>
            ))}
          </div>

          <ProjectActionLinks url={project.url} githubUrl={project.githubUrl} />
        </div>
      </div>
    </article>
  );
}
