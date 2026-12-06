"use client";

import { useState } from "react";
import {
  ProjectActionLinks,
  ProjectCard,
} from "@/components/portfolio/project-card";
import { SectionHeading } from "@/components/portfolio/section-heading";
import {
  Dialog,
  DialogDescription,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog";
import { DATA } from "@/data/resume";

export function ProjectsSection() {
  const [theaterIndex, setTheaterIndex] = useState<number | null>(null);
  const activeProject =
    theaterIndex !== null ? DATA.projects[theaterIndex] : null;
  const isTheaterOpen = theaterIndex !== null;

  return (
    <section
      id="projects"
      className="scroll-mt-16 space-y-8 border-t border-dashed border-border pt-12 sm:pt-16"
    >
      <SectionHeading
        flightStop="projects"
        title="Projetos selecionados"
        description="Produtos autorais em vídeo mostrando o que construo na prática, do código ao resultado final."
      />

      <div className="space-y-8">
        {DATA.projects.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            index={index}
            paused={isTheaterOpen}
            onOpenTheater={setTheaterIndex}
          />
        ))}
      </div>

      <Dialog
        open={isTheaterOpen}
        onOpenChange={(open) => {
          if (!open) setTheaterIndex(null);
        }}
      >
        <DialogPopup showCloseButton className="max-w-4xl gap-4 p-5 sm:p-6">
          {activeProject && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 pr-10">
                <div className="space-y-0.5">
                  <DialogTitle>{activeProject.title}</DialogTitle>
                  <DialogDescription>
                    {activeProject.subtitle}
                  </DialogDescription>
                </div>

                <ProjectActionLinks
                  url={activeProject.url}
                  githubUrl={activeProject.githubUrl}
                  size="sm"
                  siteLabel="Abrir site"
                  className="flex flex-wrap items-center gap-2"
                />
              </div>

              <div className="aspect-video w-full overflow-hidden rounded-xl bg-neutral-950">
                <video
                  src={activeProject.video}
                  autoPlay
                  loop
                  controls
                  playsInline
                  className="size-full object-contain"
                >
                  <track kind="captions" />
                </video>
              </div>
            </>
          )}
        </DialogPopup>
      </Dialog>
    </section>
  );
}
