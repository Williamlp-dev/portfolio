"use client";

import { ArrowUpRight, FileDown } from "lucide-react";
import { CopyEmailButton } from "@/components/copy-email-button";
import { PlaneStencil } from "@/components/portfolio/flight/plane-stencil";
import { Button } from "@/components/ui/button";
import { DATA } from "@/data/resume";
import { scrollToPortfolioSection } from "@/lib/portfolio-actions";

export function ContactSection() {
  return (
    <section
      id="contact"
      className="scroll-mt-6 border-t border-dashed border-border pt-12 sm:pt-16"
    >
      <div className="paper-surface rounded-2xl bg-card p-5 sm:p-8 lg:p-10">
        <div className="flex items-center justify-between gap-3 border-b border-dashed border-border pb-5">
          <p className="flex items-center gap-2 font-mono text-xs font-medium text-muted-foreground">
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full bg-accent"
            />
            <span>
              Disponível
              <span className="hidden sm:inline"> para projetos</span>
            </span>
          </p>

          <button
            type="button"
            data-flight-stamp="contact"
            data-flight-active="false"
            onClick={() => scrollToPortfolioSection("top")}
            aria-label="Voltar ao topo"
            className="group/dock relative inline-flex w-fit shrink-0 cursor-pointer items-center gap-3 rounded-xl px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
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

        <div className="grid grid-cols-1 items-end gap-8 pt-6 sm:pt-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-3">
              <h2 className="font-heading text-2xl font-semibold leading-tight text-balance text-foreground sm:text-3xl lg:text-4xl">
                Vamos tirar seu próximo produto do papel.
              </h2>
              <p className="max-w-prose text-base leading-relaxed text-pretty text-muted-foreground">
                Atuo em projetos full-stack, design systems, produtos SaaS e
                consultoria técnica. Conversa direta no WhatsApp ou por e-mail.
              </p>
            </div>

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
                <span>Chamar no WhatsApp</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Button>

              <Button
                size="lg"
                variant="secondary"
                render={
                  // biome-ignore lint/a11y/useAnchorContent: Base UI render composition
                  <a
                    href={DATA.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                  />
                }
              >
                <FileDown className="size-4" aria-hidden="true" />
                <span>Currículo (PDF)</span>
              </Button>
            </div>
          </div>

          <dl className="paper-surface divide-y divide-dashed divide-border rounded-xl bg-popover px-4 py-1 sm:px-5 lg:col-span-5">
            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <dt className="shrink-0 font-mono text-xs font-medium text-muted-foreground">
                E-mail
              </dt>
              <dd className="min-w-0">
                <CopyEmailButton label={DATA.contact.email} variant="inline" />
              </dd>
            </div>

            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <dt className="shrink-0 font-mono text-xs font-medium text-muted-foreground">
                WhatsApp
              </dt>
              <dd>
                <a
                  href={DATA.contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sm font-medium tabular-nums text-foreground underline decoration-dashed underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  {DATA.contact.whatsappDisplay}
                </a>
              </dd>
            </div>

            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <dt className="shrink-0 font-mono text-xs font-medium text-muted-foreground">
                Base
              </dt>
              <dd className="text-sm font-medium text-foreground">
                {DATA.location} · Remoto
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
