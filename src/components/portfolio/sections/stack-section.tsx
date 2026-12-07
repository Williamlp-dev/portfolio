import { SectionHeading } from "@/components/portfolio/section-heading";
import { TechIcon } from "@/components/ui/tech-icon";
import { DATA } from "@/data/resume";

export function StackSection() {
  return (
    <section
      id="stack"
      className="scroll-mt-6 space-y-10 border-t border-dashed border-border pt-12 sm:pt-16"
    >
      <SectionHeading
        title="Stack de produção"
        description="Tecnologias usadas no dia a dia para desenvolver todo tipo de aplicação."
      />

      <div className="divide-y divide-dashed divide-border">
        {DATA.stackGroups.map((group, idx) => (
          <div
            key={group.title}
            className={
              idx === 0
                ? "grid grid-cols-1 gap-6 pb-9 lg:grid-cols-12 lg:gap-8"
                : idx === DATA.stackGroups.length - 1
                  ? "grid grid-cols-1 gap-6 pt-9 lg:grid-cols-12 lg:gap-8"
                  : "grid grid-cols-1 gap-6 py-9 lg:grid-cols-12 lg:gap-8"
            }
          >
            <div className="space-y-2 lg:col-span-4 lg:pt-1">
              <p className="font-mono text-xs font-medium tabular-nums text-muted-foreground">
                {group.code} · {String(group.items.length).padStart(2, "0")}{" "}
                ferramentas
              </p>
              <h3 className="font-heading text-xl font-semibold text-foreground">
                {group.title}
              </h3>
              <p className="max-w-prose text-sm leading-relaxed text-pretty text-muted-foreground">
                {group.summary}
              </p>
            </div>

            <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:col-span-8">
              {group.items.map((tech) => (
                <li
                  key={tech.name}
                  className="paper-surface flex items-center gap-3 rounded-xl bg-card px-3.5 py-3 last:odd:col-span-2 sm:last:odd:col-span-1"
                >
                  <TechIcon tech={tech.name} size={20} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {tech.name}
                    </p>
                    <p className="truncate font-mono text-xs font-medium text-muted-foreground">
                      {tech.role}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
