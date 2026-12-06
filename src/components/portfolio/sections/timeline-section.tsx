import Image from "next/image";
import { SectionHeading } from "@/components/portfolio/section-heading";
import { DATA } from "@/data/resume";

interface TimelineEntry {
  key: string;
  code: string;
  period: string;
  title: string;
  subtitle: string;
  description: string;
  logoUrl: string;
  logoBg: string;
  impact?: string;
}

const TIMELINE_ENTRIES: TimelineEntry[] = [
  ...DATA.work.map((item, idx) => ({
    key: item.company,
    code: String(idx + 1).padStart(2, "0"),
    period: item.period,
    title: item.company,
    subtitle: `${item.title} · ${item.location}`,
    description: item.description,
    logoUrl: item.logoUrl,
    logoBg: item.logoBg,
    impact: item.impact,
  })),
  ...DATA.education.map((edu, idx) => ({
    key: edu.school,
    code: String(DATA.work.length + idx + 1).padStart(2, "0"),
    period: edu.period,
    title: edu.school,
    subtitle: edu.degree,
    description: edu.description,
    logoUrl: edu.logoUrl,
    logoBg: edu.logoBg,
  })),
];

function TimelineRow({ entry }: { entry: TimelineEntry }) {
  return (
    <li
      data-flight-milestone-row={entry.code}
      data-timeline-active="false"
      className="group flex items-start gap-4"
    >
      <div className="flex w-11 shrink-0 justify-center pt-0.5">
        <span
          data-flight-milestone={entry.code}
          className="paper-surface inline-flex size-8 items-center justify-center rounded-full border border-dashed border-border bg-background font-mono text-xs font-medium tabular-nums text-muted-foreground transition-[background-color,border-color,color,transform] duration-200 ease-out group-data-[timeline-active=true]:scale-105 group-data-[timeline-active=true]:border-solid group-data-[timeline-active=true]:border-accent group-data-[timeline-active=true]:bg-accent group-data-[timeline-active=true]:text-accent-foreground motion-reduce:transition-none"
        >
          {entry.code}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col sm:flex-row gap-2.5 sm:gap-8">
        <p className="sm:w-40 shrink-0 font-mono text-sm tabular-nums text-muted-foreground sm:pt-1.5 transition-[color] duration-200 ease-out group-data-[timeline-active=true]:text-foreground motion-reduce:transition-none">
          {entry.period}
        </p>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex items-center gap-3">
            <div
              className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg p-1.5"
              style={{ backgroundColor: entry.logoBg }}
            >
              <Image
                src={entry.logoUrl}
                alt={entry.title}
                width={32}
                height={32}
                unoptimized
                className="size-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <h3 className="font-heading text-lg font-semibold text-foreground">
                {entry.title}
              </h3>
              <p className="text-sm text-muted-foreground">{entry.subtitle}</p>
            </div>
          </div>

          <p className="max-w-prose text-base leading-relaxed text-pretty text-muted-foreground">
            {entry.description}
          </p>

          {entry.impact && (
            <p className="paper-surface inline-flex items-center gap-2 rounded-lg bg-card px-3 py-1 font-mono text-sm font-medium tabular-nums text-muted-foreground transition-[color] duration-200 ease-out group-data-[timeline-active=true]:text-foreground motion-reduce:transition-none">
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-border transition-[background-color] duration-200 ease-out group-data-[timeline-active=true]:bg-accent motion-reduce:transition-none"
              />
              <span>{entry.impact}</span>
            </p>
          )}
        </div>
      </div>
    </li>
  );
}

export function TimelineSection() {
  return (
    <section
      id="work"
      className="scroll-mt-16 space-y-8 border-t border-dashed border-border pt-12 sm:pt-16"
    >
      <SectionHeading
        flightStop="work"
        title="Trajetória e formação"
        description="Experiência prática construindo SaaS e interfaces de alto tráfego."
      />

      <ol className="space-y-9">
        {TIMELINE_ENTRIES.map((entry) => (
          <TimelineRow key={entry.key} entry={entry} />
        ))}
      </ol>
    </section>
  );
}
