"use client";

import { useEffect, useRef, useState } from "react";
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
  const trailPathRef = useRef<SVGPathElement | null>(null);
  const planeLayerRef = useRef<SVGGElement | null>(null);
  const planeTransformRef = useRef<SVGGElement | null>(null);
  const planeBlurRef = useRef<SVGFEGaussianBlurElement | null>(null);
  const topWingRef = useRef<SVGPathElement | null>(null);
  const bottomWingRef = useRef<SVGPathElement | null>(null);
  const centerFoldRef = useRef<SVGPathElement | null>(null);
  const keelRef = useRef<SVGPathElement | null>(null);
  const shadowTransformRef = useRef<SVGGElement | null>(null);
  const shadowPathRef = useRef<SVGPathElement | null>(null);
  const shadowBlurRef = useRef<SVGFEGaussianBlurElement | null>(null);
  const lastSignatureRef = useRef("");
  const [geometry, setGeometry] = useState<FlightGeometry | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let frameId: number | null = null;
    const measure = () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(() => {
        frameId = null;
        const next = buildFlightGeometry(container);
        if (!next) return;
        const signature = getGeometrySignature(next);
        if (signature === lastSignatureRef.current) return;
        lastSignatureRef.current = signature;
        setGeometry(next);
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("load", measure);

    return () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const guide = guidePathRef.current;
    const trail = trailPathRef.current;
    const planeLayer = planeLayerRef.current;
    const planeNode = planeTransformRef.current;
    const planeBlur = planeBlurRef.current;
    const topWing = topWingRef.current;
    const bottomWing = bottomWingRef.current;
    const centerFold = centerFoldRef.current;
    const keel = keelRef.current;
    const shadowNode = shadowTransformRef.current;
    const shadowPath = shadowPathRef.current;
    const shadowBlur = shadowBlurRef.current;

    if (
      !container ||
      !geometry ||
      !guide ||
      !trail ||
      !planeLayer ||
      !planeNode ||
      !planeBlur ||
      !topWing ||
      !bottomWing ||
      !centerFold ||
      !keel ||
      !shadowNode ||
      !shadowPath ||
      !shadowBlur
    ) {
      return;
    }

    return attachFlightEngine(
      {
        container,
        guide,
        trail,
        planeLayer,
        planeNode,
        planeBlur,
        topWing,
        bottomWing,
        centerFold,
        keel,
        shadowNode,
        shadowPath,
        shadowBlur,
      },
      geometry,
    );
  }, [geometry]);

  return (
    <div ref={containerRef} className="relative min-h-dvh">
      {geometry && (
        <svg
          viewBox={`0 0 ${geometry.width} ${geometry.height}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 size-full overflow-visible"
        >
          <defs>
            <mask
              id="flight-trail-mask"
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width={geometry.width}
              height={geometry.height}
            >
              <path
                ref={trailPathRef}
                d={geometry.fullPath}
                fill="none"
                stroke="#ffffff"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray="99999"
                strokeDashoffset="99999"
              />
            </mask>
          </defs>
          <path
            ref={guidePathRef}
            d={geometry.fullPath}
            fill="none"
            stroke="var(--border)"
            strokeWidth="1.25"
            strokeDasharray="4 9"
            strokeLinecap="round"
            opacity="0.38"
          />
          <path
            d={geometry.fullPath}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.9"
            strokeDasharray="4 9"
            strokeLinecap="round"
            mask="url(#flight-trail-mask)"
            opacity="0.9"
          />
        </svg>
      )}

      {children}

      {geometry && (
        <svg
          viewBox={`0 0 ${geometry.width} ${geometry.height}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 size-full overflow-visible"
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
        <svg
          viewBox={`0 0 ${geometry.width} ${geometry.height}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-40 size-full overflow-visible"
        >
          <defs>
            <filter
              id="origami-shadow-blur"
              x="-100%"
              y="-100%"
              width="300%"
              height="300%"
            >
              <feGaussianBlur ref={shadowBlurRef} stdDeviation="1.0" />
            </filter>
            <filter
              id="origami-dof-blur"
              x="-40%"
              y="-40%"
              width="180%"
              height="180%"
            >
              <feGaussianBlur ref={planeBlurRef} stdDeviation="0" />
            </filter>
          </defs>
          <g ref={planeLayerRef} style={{ opacity: 0 }}>
            <g ref={shadowTransformRef}>
              <path
                ref={shadowPathRef}
                d={PLANE_OUTLINE_D}
                fill="#000000"
                opacity="0.24"
                filter="url(#origami-shadow-blur)"
              />
            </g>

            <g ref={planeTransformRef}>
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
            </g>
          </g>
        </svg>
      )}
    </div>
  );
}
