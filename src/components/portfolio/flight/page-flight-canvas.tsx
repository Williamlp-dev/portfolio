"use client";

import { useEffect, useRef, useState } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { attachFlightEngine } from "./engine";
import {
  buildFlightGeometry,
  type FlightGeometry,
  PLANE_CREASE_D,
  PLANE_OUTLINE_D,
} from "./geometry";

function getGeometrySignature(geo: FlightGeometry) {
  const stopsKey = geo.stops
    .map((s) => `${s.id}:${s.x.toFixed(1)},${s.y.toFixed(1)}`)
    .join("|");
  const milestonesKey = geo.milestones
    .map((m) => `${m.code}:${m.y.toFixed(1)}`)
    .join("|");
  return `${geo.width}x${geo.height}|${stopsKey}|${milestonesKey}|${geo.fullPath}`;
}

export function PageFlightCanvas({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const guidePathRef = useRef<SVGPathElement | null>(null);
  const trailClipRef = useRef<HTMLDivElement | null>(null);
  const planeLayerRef = useRef<HTMLDivElement | null>(null);
  const planeNodeRef = useRef<HTMLDivElement | null>(null);
  const topWingRef = useRef<SVGPathElement | null>(null);
  const bottomWingRef = useRef<SVGPathElement | null>(null);
  const centerFoldRef = useRef<SVGPathElement | null>(null);
  const keelRef = useRef<SVGPathElement | null>(null);
  const shadowNodeRef = useRef<HTMLDivElement | null>(null);
  const shadowPathRef = useRef<SVGPathElement | null>(null);
  const lastSignatureRef = useRef("");
  const lastSizeRef = useRef({ width: 0, height: 0 });
  const [geometry, setGeometry] = useState<FlightGeometry | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let frameId: number | null = null;
    let active = true;

    const runMeasure = (force = false) => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(() => {
        frameId = null;
        if (!active) return;
        const w = container.clientWidth;
        const h = container.offsetHeight;
        // Ignore mobile URL bar resize noise when container dimensions did not meaningfully change.
        if (
          !force &&
          lastSizeRef.current.width === w &&
          Math.abs(lastSizeRef.current.height - h) < 8
        ) {
          return;
        }
        const next = buildFlightGeometry(container);
        if (!next) return;
        lastSizeRef.current = { width: next.width, height: next.height };
        const signature = getGeometrySignature(next);
        if (signature === lastSignatureRef.current) return;
        lastSignatureRef.current = signature;
        setGeometry(next);
      });
    };

    const onResize = () => {
      if (container.clientWidth !== lastSizeRef.current.width) {
        runMeasure(true);
      }
    };

    const onFontOrLoad = () => runMeasure(true);

    runMeasure(true);
    const observer = new ResizeObserver(() => runMeasure(false));
    observer.observe(container);
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("load", onFontOrLoad);
    void document.fonts?.ready.then(onFontOrLoad);

    return () => {
      active = false;
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onFontOrLoad);
    };
  }, []);

  useGSAP(
    () => {
      const container = containerRef.current;
      const guide = guidePathRef.current;
      const trailClip = trailClipRef.current;
      const planeLayer = planeLayerRef.current;
      const planeNode = planeNodeRef.current;
      const topWing = topWingRef.current;
      const bottomWing = bottomWingRef.current;
      const centerFold = centerFoldRef.current;
      const keel = keelRef.current;
      const shadowNode = shadowNodeRef.current;
      const shadowPath = shadowPathRef.current;

      if (
        !container ||
        !geometry ||
        !guide ||
        !trailClip ||
        !planeLayer ||
        !planeNode ||
        !topWing ||
        !bottomWing ||
        !centerFold ||
        !keel ||
        !shadowNode ||
        !shadowPath
      ) {
        return;
      }

      const cleanup = attachFlightEngine(
        {
          container,
          guide,
          trailClip,
          planeLayer,
          planeNode,
          topWing,
          bottomWing,
          centerFold,
          keel,
          shadowNode,
          shadowPath,
        },
        geometry,
      );
      ScrollTrigger.refresh();
      return cleanup;
    },
    { scope: containerRef, dependencies: [geometry], revertOnUpdate: true },
  );

  return (
    <div ref={containerRef} className="relative min-h-svh">
      {geometry && (
        <>
          <svg
            width={geometry.width}
            height={geometry.height}
            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 z-0 overflow-visible"
          >
            <path
              ref={guidePathRef}
              d={geometry.fullPath}
              fill="none"
              stroke="var(--border)"
              strokeWidth="1.25"
              strokeDasharray="4 9"
              strokeLinecap="round"
              className="opacity-45 md:opacity-[0.38]"
            />
          </svg>

          <div
            ref={trailClipRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 z-0 hidden md:block"
            style={{
              width: geometry.width,
              height: geometry.height,
              clipPath: "inset(0px 0px 100% 0px)",
            }}
          >
            <svg
              width={geometry.width}
              height={geometry.height}
              viewBox={`0 0 ${geometry.width} ${geometry.height}`}
              preserveAspectRatio="none"
              aria-hidden="true"
              className="overflow-visible"
            >
              <path
                d={geometry.fullPath}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.9"
                strokeDasharray="4 9"
                strokeLinecap="round"
                opacity="0.9"
              />
            </svg>
          </div>
        </>
      )}

      {children}

      {geometry && (
        <svg
          width={geometry.width}
          height={geometry.height}
          viewBox={`0 0 ${geometry.width} ${geometry.height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-20 overflow-visible"
        >
          {geometry.stops.slice(1, -1).map((stop, idx) => (
            <g
              key={stop.id}
              data-flight-mid-stop={idx + 1}
              data-flight-active="false"
              className="group"
              transform={`translate(${stop.x.toFixed(1)}, ${stop.y.toFixed(1)}) rotate(90) scale(0.8)`}
            >
              <path
                d={PLANE_OUTLINE_D}
                strokeWidth="1.35"
                strokeLinejoin="round"
                className="fill-none stroke-muted-foreground/45 [stroke-dasharray:3.5_4] group-data-[flight-active=true]:fill-accent/14 group-data-[flight-active=true]:stroke-accent/75 group-data-[flight-active=true]:[stroke-dasharray:4_3]"
              />
              <path
                d={PLANE_CREASE_D}
                strokeWidth="1.1"
                className="fill-none stroke-muted-foreground/35 [stroke-dasharray:3_3] group-data-[flight-active=true]:stroke-accent/55"
              />
            </g>
          ))}
        </svg>
      )}

      {geometry && (
        <div
          ref={planeLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-x-clip"
          style={{ opacity: 0 }}
        >
          <div
            ref={shadowNodeRef}
            className="pointer-events-none absolute top-0 left-0 will-change-transform md:blur-xs"
            style={{ width: 96, height: 96, marginLeft: -48, marginTop: -48 }}
          >
            <svg
              viewBox="-48 -48 96 96"
              width={96}
              height={96}
              aria-hidden="true"
              className="overflow-visible"
            >
              <path ref={shadowPathRef} d={PLANE_OUTLINE_D} fill="#000000" />
            </svg>
          </div>

          <div
            ref={planeNodeRef}
            className="pointer-events-none absolute top-0 left-0 will-change-transform"
            style={{ width: 96, height: 96, marginLeft: -48, marginTop: -48 }}
          >
            <svg
              viewBox="-48 -48 96 96"
              width={96}
              height={96}
              aria-hidden="true"
              className="overflow-visible"
            >
              <path
                ref={centerFoldRef}
                d="M -9 0 L -22 -13.5 L -26 -11 L -22 0 Z"
                fill="#d7d4cd"
                stroke="#1c1a17"
                strokeOpacity="0.26"
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
              <path
                ref={keelRef}
                d="M -9 0 L -22 0 L -26 11 L -22 13.5 Z"
                fill="#e6e3dc"
                stroke="#1c1a17"
                strokeOpacity="0.26"
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
              <path
                ref={topWingRef}
                d="M 34 0 L -22 -13.5 L -9 0 Z"
                fill="#ffffff"
                stroke="#1c1a17"
                strokeOpacity="0.28"
                strokeWidth="1"
                strokeLinejoin="round"
              />
              <path
                ref={bottomWingRef}
                d="M 34 0 L -9 0 L -22 13.5 Z"
                fill="#f5f4f0"
                stroke="#1c1a17"
                strokeOpacity="0.28"
                strokeWidth="1"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
