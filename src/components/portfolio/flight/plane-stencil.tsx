import { PLANE_CREASE_D, PLANE_OUTLINE_D } from "./geometry";

interface PlaneStencilProps {
  transform: string;
  active?: boolean;
  reactiveGroup?: boolean;
  strokeWidth?: number;
  creaseWidth?: number;
  className?: string;
}

export function PlaneStencil({
  transform,
  active = false,
  reactiveGroup = false,
  strokeWidth = 1.6,
  creaseWidth = 1.25,
  className = "h-12 w-15 overflow-visible",
}: PlaneStencilProps) {
  return (
    <svg viewBox="-30 -24 60 48" aria-hidden="true" className={className}>
      <g transform={transform}>
        <path
          d={PLANE_OUTLINE_D}
          fill="none"
          stroke={active ? "var(--accent)" : "var(--muted-foreground)"}
          strokeOpacity={active ? "0.75" : "0.52"}
          strokeWidth={strokeWidth}
          strokeDasharray="4 4"
          strokeLinejoin="round"
          className={
            reactiveGroup
              ? "group-data-[flight-active=true]:fill-accent/15 group-data-[flight-active=true]:stroke-accent"
              : undefined
          }
        />
        <path
          d={PLANE_CREASE_D}
          fill="none"
          stroke={active ? "var(--accent)" : "var(--muted-foreground)"}
          strokeOpacity={active ? "0.6" : "0.38"}
          strokeWidth={creaseWidth}
          strokeDasharray="3.5 3.5"
          className={
            reactiveGroup
              ? "group-data-[flight-active=true]:stroke-accent"
              : undefined
          }
        />
      </g>
    </svg>
  );
}
