import { ArrowUpRight, FileDown } from "lucide-react";
import Image from "next/image";
import { CopyEmailButton } from "@/components/copy-email-button";
import { Button } from "@/components/ui/button";
import { DATA } from "@/data/resume";

export function HeroSection() {
  return (
    <section
      id="top"
      className="scroll-mt-16 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-8 sm:gap-12 pt-10 pb-2 sm:pt-20 sm:pb-6 lg:pt-24 lg:pb-8"
    >
      <div className="min-w-0 flex-1 space-y-6">
        <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-semibold leading-none text-balance text-foreground">
          Do banco de dados ao detalhe na interface.
        </h1>

        <p className="max-w-prose text-base sm:text-lg leading-relaxed text-pretty text-muted-foreground">
          {DATA.description}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            size="lg"
            render={
              // biome-ignore lint/a11y/useAnchorContent: Base UI render composition
              <a
                href={DATA.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            <span>Iniciar conversa</span>
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Button>

          <CopyEmailButton label="Copiar e-mail" />
        </div>

        <div className="flex flex-wrap items-center gap-5 pt-1">
          <a
            href={DATA.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            download
            className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <FileDown className="size-4" aria-hidden="true" />
            <span className="underline decoration-dashed underline-offset-4">
              Currículo (PDF)
            </span>
          </a>
          <a
            href={DATA.contact.social.GitHub.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-foreground underline decoration-dashed underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            GitHub
          </a>
          <a
            href={DATA.contact.social.LinkedIn.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-foreground underline decoration-dashed underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            LinkedIn
          </a>
        </div>
      </div>

      <figure className="paper-surface w-44 sm:w-56 shrink-0 space-y-2 rounded-2xl bg-card p-2.5">
        <div className="relative aspect-3/4 w-full overflow-hidden rounded-xl bg-neutral-950">
          <Image
            src={DATA.avatarUrl}
            alt={DATA.name}
            fill
            priority
            sizes="(min-width: 640px) 224px, 176px"
            className="object-cover object-center contrast-95 saturate-90"
          />
          <span
            aria-hidden="true"
            className="paper-print pointer-events-none absolute inset-0 opacity-85 dark:opacity-65"
          />
        </div>
        <figcaption className="flex items-center justify-between px-1 font-mono text-sm tabular-nums text-muted-foreground">
          <span>{DATA.location}</span>
          <span>2026</span>
        </figcaption>
      </figure>
    </section>
  );
}
