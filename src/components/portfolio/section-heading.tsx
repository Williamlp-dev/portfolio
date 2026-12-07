interface SectionHeadingProps {
  title: string;
  description: string;
  flightStop?: "projects" | "work";
}

export function SectionHeading({
  title,
  description,
  flightStop,
}: SectionHeadingProps) {
  const copy = (
    <div className="space-y-1.5">
      <h2 className="font-heading text-2xl font-semibold text-balance text-foreground sm:text-3xl">
        {title}
      </h2>
      <p className="text-base text-pretty text-muted-foreground">
        {description}
      </p>
    </div>
  );

  if (!flightStop) return copy;

  return (
    <div className="flex items-start gap-4">
      <span
        data-flight-stop={flightStop}
        aria-hidden="true"
        className="mt-1 inline-block size-11 shrink-0"
      />
      {copy}
    </div>
  );
}
