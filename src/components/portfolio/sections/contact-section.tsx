"use client";

import { ArrowUpRight } from "lucide-react";
import { CopyEmailButton } from "@/components/copy-email-button";
import { PlaneStencil } from "@/components/portfolio/flight/plane-stencil";
import { Button } from "@/components/ui/button";
import { DATA } from "@/data/resume";
import { scrollToPortfolioSection } from "@/lib/portfolio-actions";

export function ContactSection() {
  return (
    <section
      id="contact"
      className="scroll-mt-16 border-t border-dashed border-border pt-12 sm:pt-16"
    >
      <div className="paper-surface space-y-6 rounded-2xl bg-card p-5 sm:p-10">
        <div className="flex flex-col-reverse sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-balance text-foreground">
              Vamos tirar seu próximo produto do papel.
            </h2>
            <p className="max-w-prose text-base leading-relaxed text-pretty text-muted-foreground">
              Disponível para projetos full-stack, design systems, produtos SaaS
              e consultoria técnica. Resposta direta no WhatsApp ou e-mail.
            </p>
          </div>

          <button
            type="button"
            data-flight-stamp="contact"
            data-flight-active="false"
            onClick={() => scrollToPortfolioSection("top")}
            aria-label="Voltar ao topo"
            className="group/dock relative inline-flex w-fit shrink-0 cursor-pointer items-center gap-3 self-end sm:self-start rounded-xl px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span
              aria-hidden="true"
              className="paper-surface pointer-events-none absolute inset-0 z-0 origin-center rounded-[inherit] bg-popover transition-transform duration-75 ease-linear group-active/dock:[transform:scaleX(0.95)] motion-reduce:transition-none motion-reduce:group-active/dock:[transform:none]"
            />
            <span
              data-flight-stop="contact"
              data-flight-active="false"
              className="group relative z-10 inline-flex h-12 w-15 shrink-0 items-center justify-center"
            >
              <PlaneStencil
                transform="rotate(-4) scale(0.9, 0.792)"
                reactiveGroup
                strokeWidth={1.4}
                creaseWidth={1.15}
              />
            </span>
            <span className="paper-surface relative z-10 inline-flex items-center rounded-lg bg-primary px-3 py-1.5 font-mono text-sm font-medium text-primary-foreground">
              ↑ Topo
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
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
            <span>Chamar no WhatsApp</span>
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Button>

          <CopyEmailButton label={DATA.contact.email} variant="inline" />
        </div>
      </div>
    </section>
  );
}
