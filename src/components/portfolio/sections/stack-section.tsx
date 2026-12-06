import { SectionHeading } from "@/components/portfolio/section-heading";
import { TechIcon } from "@/components/ui/tech-icon";
import { DATA } from "@/data/resume";

export function StackSection() {
  return (
    <section
      id="stack"
      className="scroll-mt-16 space-y-8 border-t border-dashed border-border pt-12 sm:pt-16"
    >
      <SectionHeading
        title="Stack de produção"
        description="Tecnologias usadas no dia a dia para desenvolver todo tipo de aplicação."
      />

      <dl className="paper-surface space-y-6 rounded-2xl bg-card p-6 sm:p-7">
        {DATA.stackGroups.map((group) => (
          <div
            key={group.title}
            className="flex flex-col sm:flex-row gap-3 sm:gap-8"
          >
            <dt className="sm:w-40 shrink-0 text-sm font-semibold text-foreground sm:pt-0.5">
              {group.title}
            </dt>
            <dd className="flex flex-wrap gap-x-5 gap-y-3">
              {group.items.map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center gap-2 text-sm font-medium text-foreground"
                >
                  <TechIcon tech={tech} size={16} />
                  <span>{tech}</span>
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
