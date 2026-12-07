import { gsap } from "@/lib/gsap";
import {
  clamp,
  computePaperDartFrame,
  type FlightGeometry,
  smoothstep,
} from "./geometry";

export interface FlightEngineNodes {
  container: HTMLElement;
  guide: SVGPathElement;
  trailClip: HTMLDivElement;
  planeLayer: HTMLDivElement;
  planeNode: HTMLDivElement;
  topWing: SVGPathElement;
  bottomWing: SVGPathElement;
  centerFold: SVGPathElement;
  keel: SVGPathElement;
  shadowNode: HTMLDivElement;
  shadowPath: SVGPathElement;
}

interface PathLookupTable {
  step: number;
  count: number;
  totalLength: number;
  xs: Float32Array;
  ys: Float32Array;
}

const LUT_STEP_PX = 8;
const MOBILE_BOTTOM_BAR_BUFFER_PX = 100;
const IDLE_SWAY_HOLD_MS = 3800;
const IDLE_SWAY_FADE_MS = 1400;
const RAD_TO_DEG = 180 / Math.PI;
const DEG_TO_RAD = Math.PI / 180;

const LEG_CONFIG_TIMELINE = [
  { peak: 0.5, peakPos: 0.62, power: 1.35 },
  { peak: 1.0, peakPos: 0.7, power: 1.4 },
  { peak: 0, peakPos: 0.5, power: 1.35 },
  { peak: 0.48, peakPos: 0.46, power: 1.35 },
] as const;

const LEG_CONFIG_DIRECT = [
  { peak: 0.5, peakPos: 0.62, power: 1.35 },
  { peak: 1.0, peakPos: 0.7, power: 1.4 },
  { peak: 0.48, peakPos: 0.44, power: 1.35 },
] as const;

function buildPathLut(
  guide: SVGPathElement,
  totalLength: number,
): PathLookupTable {
  const count = Math.max(2, Math.ceil(totalLength / LUT_STEP_PX) + 1);
  const xs = new Float32Array(count);
  const ys = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const dist = i === count - 1 ? totalLength : i * LUT_STEP_PX;
    const pt = guide.getPointAtLength(dist);
    xs[i] = pt.x;
    ys[i] = pt.y;
  }

  return { step: LUT_STEP_PX, count, totalLength, xs, ys };
}

function samplePathPoint(lut: PathLookupTable, dist: number) {
  const clamped = clamp(dist, 0, lut.totalLength);
  if (clamped >= lut.totalLength) {
    const last = lut.count - 1;
    return { x: lut.xs[last], y: lut.ys[last] };
  }
  const idx = Math.min(lut.count - 2, Math.floor(clamped / lut.step));
  const nextDist =
    idx === lut.count - 2 ? lut.totalLength : (idx + 1) * lut.step;
  const baseDist = idx * lut.step;
  const t = clamp(
    (clamped - baseDist) / Math.max(0.001, nextDist - baseDist),
    0,
    1,
  );

  return {
    x: lut.xs[idx] + (lut.xs[idx + 1] - lut.xs[idx]) * t,
    y: lut.ys[idx] + (lut.ys[idx + 1] - lut.ys[idx]) * t,
  };
}

function sampleForwardAngle(lut: PathLookupTable, dist: number) {
  const ahead = samplePathPoint(lut, Math.min(lut.totalLength, dist + 5));
  const behind = samplePathPoint(lut, Math.max(0, dist - 5));
  return Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * RAD_TO_DEG;
}

function measureSegmentLengths(totalLength: number, segmentPaths: string[]) {
  const tempPath = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "path",
  );
  const cumulative: number[] = [0];
  let running = 0;
  for (const d of segmentPaths) {
    tempPath.setAttribute("d", d);
    running += tempPath.getTotalLength();
    cumulative.push(running);
  }
  const scaleFix = running > 0 ? totalLength / running : 1;
  return {
    lengths: cumulative.map((len) => len * scaleFix),
    scaleFix,
  };
}

function buildScrollAnchors(
  anchorYs: number[],
  viewportHeight: number,
  maxScroll: number,
) {
  const focusOffset = viewportHeight * 0.46;
  const anchors: number[] = [0];
  for (let i = 1; i < anchorYs.length - 1; i++) {
    const raw = (anchorYs[i] - focusOffset) / maxScroll;
    const minAllowed = anchors[i - 1] + 0.04;
    const remaining = anchorYs.length - 1 - i;
    const maxAllowed = 1 - remaining * 0.04;
    anchors.push(clamp(raw, minAllowed, maxAllowed));
  }
  anchors.push(1);
  return anchors;
}

function findDistForY(lut: PathLookupTable, targetY: number) {
  const last = lut.count - 1;
  if (targetY <= lut.ys[0]) return 0;
  if (targetY >= lut.ys[last]) return lut.totalLength;

  let lo = 0;
  let hi = last;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (lut.ys[mid] <= targetY) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const y0 = lut.ys[lo];
  const y1 = lut.ys[hi];
  const t = clamp((targetY - y0) / Math.max(0.001, y1 - y0), 0, 1);
  const d0 = lo * lut.step;
  const d1 = hi === last ? lut.totalLength : hi * lut.step;
  return d0 + (d1 - d0) * t;
}

function mapProgressToDistance(
  progress: number,
  scrollAnchors: number[],
  anchorYs: number[],
  lengths: number[],
  lut: PathLookupTable,
) {
  const p = clamp(progress, 0, 1);
  if (p <= 0.0004) return 0;
  if (p >= 0.9996) return lut.totalLength;

  for (let i = 0; i < scrollAnchors.length - 1; i++) {
    const startS = scrollAnchors[i];
    const endS = scrollAnchors[i + 1];
    if (p <= endS || i === scrollAnchors.length - 2) {
      const linearT = clamp(
        (p - startS) / Math.max(0.0001, endS - startS),
        0,
        1,
      );
      const t = i === 0 ? 1 - (1 - linearT) ** 1.35 : linearT;
      const distArc = lengths[i] + t * (lengths[i + 1] - lengths[i]);
      const targetY = anchorYs[i] + t * (anchorYs[i + 1] - anchorYs[i]);
      const distY = clamp(
        findDistForY(lut, targetY),
        lengths[i],
        lengths[i + 1],
      );
      const landingBlend = smoothstep(
        lut.totalLength - 180,
        lut.totalLength,
        distArc,
      );
      return distY + (distArc - distY) * landingBlend;
    }
  }
  return lut.totalLength;
}

function computeElevationArch(
  dist: number,
  lengths: number[],
  hasTimeline: boolean,
  reducedMotion: boolean,
) {
  if (reducedMotion) return 0;
  const legConfigs = hasTimeline ? LEG_CONFIG_TIMELINE : LEG_CONFIG_DIRECT;

  for (let i = 0; i < lengths.length - 1; i++) {
    const start = lengths[i];
    const end = lengths[i + 1];
    if (dist >= start && dist <= end) {
      const cfg = legConfigs[i] ?? { peak: 0.5, peakPos: 0.5, power: 1.35 };
      if (cfg.peak === 0) return 0;
      const t = clamp((dist - start) / Math.max(1, end - start), 0, 1);
      const warpExp = Math.log(0.5) / Math.log(cfg.peakPos);
      const u = t > 0 ? t ** warpExp : 0;
      const arch = Math.sin(Math.PI * u) ** cfg.power * cfg.peak;
      return i === 0 ? arch * smoothstep(90, 260, dist) : arch;
    }
  }
  return 0;
}

function computeGroundAltitude(
  dist: number,
  totalLength: number,
  elevation: number,
  airspeed: number,
) {
  const landingFactor = smoothstep(totalLength - 180, totalLength, dist);
  const groundAlt =
    dist <= 10 ? 2.0 : 4.5 * (1 - landingFactor) + 1.6 * landingFactor;
  const maxAlt = airspeed > 0 ? 74 : 68;
  return clamp(
    groundAlt + elevation * 62 + airspeed * 0.4 * (1 - landingFactor),
    1.6,
    maxAlt,
  );
}

function computeFlightAngle(
  rawAngle: number,
  safeDist: number,
  landingFactor: number,
  swayYawDeg = 0,
) {
  const takeoffAngleBlend = smoothstep(0, 44, safeDist);
  const flightAngle = (((rawAngle + 540) % 360) - 180) * takeoffAngleBlend;
  const landingAngleDelta = ((-4 - flightAngle + 540) % 360) - 180;
  return (
    flightAngle +
    swayYawDeg * (1 - landingFactor) +
    landingAngleDelta * landingFactor
  );
}

function computeGliderSway(
  dist: number,
  totalLength: number,
  elevation: number,
  airspeed: number,
  idleDecay: number,
  nowMs: number,
) {
  if (idleDecay <= 0.001) {
    return { roll: 0, yawDeg: 0, perp: 0, bobY: 0 };
  }

  const endLock =
    smoothstep(16, 110, dist) *
    (1 - smoothstep(totalLength - 140, totalLength - 10, dist));
  const glideEnergy = clamp(
    smoothstep(0.03, 0.24, elevation) + smoothstep(0.35, 7, airspeed) * 0.6,
    0,
    1,
  );
  const weight = endLock * glideEnergy * idleDecay;
  if (weight <= 0.001) {
    return { roll: 0, yawDeg: 0, perp: 0, bobY: 0 };
  }

  const tSec = nowMs * 0.001;
  const primaryWave = Math.sin(tSec * 2.05);
  const secondaryWave = Math.sin(tSec * 3.35 + 1.15);
  const thermalWave = Math.sin(tSec * 1.45 + 0.4);

  return {
    roll: (primaryWave * 0.22 + secondaryWave * 0.08) * weight,
    yawDeg: (primaryWave * 3.4 + secondaryWave * 1.4) * weight,
    perp: (Math.cos(tSec * 2.05) * 4.5 + secondaryWave * 1.8) * weight,
    bobY: thermalWave * 3.8 * weight,
  };
}

function dampFactor(rateAt60Hz: number, dt: number) {
  return 1 - (1 - rateAt60Hz) ** dt;
}

export function attachFlightEngine(
  nodes: FlightEngineNodes,
  geometry: FlightGeometry,
): () => void {
  const {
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
  } = nodes;

  const totalLength = guide.getTotalLength();
  if (totalLength <= 0) return () => {};

  const pathLut = buildPathLut(guide, totalLength);
  const { lengths, scaleFix } = measureSegmentLengths(
    totalLength,
    geometry.segmentPaths,
  );
  const hasTimeline = geometry.segmentPaths.length === 4;
  const stopLengths = hasTimeline
    ? [lengths[0], lengths[1], lengths[2], lengths[4]]
    : lengths;

  const stopElements = geometry.stops.map((s) => ({
    stop: container.querySelector<HTMLElement>(`[data-flight-stop="${s.id}"]`),
    stamp: container.querySelector<HTMLElement>(
      `[data-flight-stamp="${s.id}"]`,
    ),
  }));

  const midStopElements = Array.from(
    container.querySelectorAll<SVGGElement>("[data-flight-mid-stop]"),
  )
    .map((el) => ({ el, index: Number(el.dataset.flightMidStop) }))
    .filter((entry) => !Number.isNaN(entry.index));

  const workStop = geometry.stops.find((s) => s.id === "work");
  const timelineMilestones = geometry.milestones
    .map((m) => ({
      row: container.querySelector<HTMLElement>(
        `[data-flight-milestone-row="${m.code}"]`,
      ),
      dist:
        lengths[2] +
        Math.max(0, m.y - (workStop ? workStop.y : m.y)) * scaleFix,
    }))
    .filter((entry): entry is { row: HTMLElement; dist: number } =>
      Boolean(entry.row),
    );

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const isMobile = geometry.width < 768;
  const isCompact = isMobile || window.matchMedia("(pointer: coarse)").matches;

  let viewportWidth = Math.max(1, window.innerWidth);
  let viewportHeight = Math.max(1, window.innerHeight);

  const getEndScroll = () => {
    const bottomLimit = container.offsetHeight - window.innerHeight;
    if (!isCompact) return Math.max(1, bottomLimit);
    const contactStop = geometry.stops[geometry.stops.length - 1];
    const contactCentered = contactStop
      ? contactStop.y - window.innerHeight * 0.46
      : bottomLimit - MOBILE_BOTTOM_BAR_BUFFER_PX;
    return Math.max(
      1,
      Math.min(bottomLimit - MOBILE_BOTTOM_BAR_BUFFER_PX, contactCentered),
    );
  };

  let maxScroll = Math.max(1, getEndScroll());
  let scrollAnchors = buildScrollAnchors(
    geometry.anchorYs,
    viewportHeight,
    maxScroll,
  );
  let isDark = document.documentElement.classList.contains("dark");
  let lastReached = -1;

  const cache = {
    trailClipBottom: -1,
    dartRoll: Number.NaN,
    dartElevation: Number.NaN,
    planeTransform: "",
    planeFilter: "",
    shadowTransform: "",
    shadowAlpha: "",
  };

  const refreshMetrics = (start: number, end: number) => {
    viewportWidth = Math.max(1, window.innerWidth);
    viewportHeight = Math.max(1, window.innerHeight);
    maxScroll = Math.max(1, end - start);
    scrollAnchors = buildScrollAnchors(
      geometry.anchorYs,
      viewportHeight,
      maxScroll,
    );
  };

  const syncStopStamps = (safeDist: number) => {
    for (const milestone of timelineMilestones) {
      const nextActive = safeDist + 16 >= milestone.dist ? "true" : "false";
      if (milestone.row.dataset.timelineActive !== nextActive) {
        milestone.row.dataset.timelineActive = nextActive;
      }
    }

    let reached = 0;
    for (let i = 0; i < stopLengths.length; i++) {
      if (safeDist + 28 >= stopLengths[i]) {
        reached = i;
      }
    }
    if (reached === lastReached) return;
    lastReached = reached;

    for (let i = 0; i < stopElements.length; i++) {
      const { stop, stamp } = stopElements[i];
      const active = i <= reached ? "true" : "false";
      if (stop) stop.dataset.flightActive = active;
      if (stamp) stamp.dataset.flightActive = active;
    }

    for (const mid of midStopElements) {
      const active = mid.index <= reached ? "true" : "false";
      if (mid.el.dataset.flightActive !== active) {
        mid.el.dataset.flightActive = active;
      }
    }
  };

  const updateTrailClip = (safeDist: number, ptY: number) => {
    const nextClipBottom =
      safeDist <= 2
        ? geometry.height
        : safeDist >= totalLength - 6
          ? 0
          : Math.max(0, geometry.height - ptY - 4);
    if (Math.abs(nextClipBottom - cache.trailClipBottom) >= 1) {
      trailClip.style.clipPath = `inset(0px 0px ${nextClipBottom.toFixed(0)}px 0px)`;
      cache.trailClipBottom = nextClipBottom;
    }
  };

  const writeFlightNodes = (
    planeX: number,
    planeY: number,
    angle: number,
    scaleX: number,
    scaleY: number,
    shadowX: number,
    shadowY: number,
    shadowScale: number,
    shadowAlpha: number,
  ) => {
    const nextPlaneTransform = `translate3d(${planeX.toFixed(2)}px, ${planeY.toFixed(2)}px, 0) rotate(${angle.toFixed(2)}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
    if (nextPlaneTransform !== cache.planeTransform) {
      planeNode.style.transform = nextPlaneTransform;
      cache.planeTransform = nextPlaneTransform;
    }

    const nextShadowTransform = `translate3d(${shadowX.toFixed(2)}px, ${shadowY.toFixed(2)}px, 0) rotate(${angle.toFixed(2)}deg) scale(${shadowScale.toFixed(3)}, ${(shadowScale * 0.88).toFixed(3)})`;
    if (nextShadowTransform !== cache.shadowTransform) {
      shadowNode.style.transform = nextShadowTransform;
      cache.shadowTransform = nextShadowTransform;
    }

    const nextShadowAlpha = shadowAlpha.toFixed(2);
    if (nextShadowAlpha !== cache.shadowAlpha) {
      shadowNode.style.opacity = nextShadowAlpha;
      cache.shadowAlpha = nextShadowAlpha;
    }
  };

  const getDistance = (progress: number) =>
    mapProgressToDistance(
      progress,
      scrollAnchors,
      geometry.anchorYs,
      lengths,
      pathLut,
    );

  if (isCompact || reducedMotion) {
    trailClip.style.display = isMobile ? "none" : "";
    planeNode.style.filter = "";

    const proxy = { progress: 0 };

    const paintCompact = (progress: number) => {
      const safeDist = getDistance(progress);
      const pt = samplePathPoint(pathLut, safeDist);
      const rawAngle = sampleForwardAngle(pathLut, safeDist);
      const elevation = computeElevationArch(
        safeDist,
        lengths,
        hasTimeline,
        reducedMotion,
      );

      if (!isMobile) {
        updateTrailClip(safeDist, pt.y);
      }

      const takeoffFactor = smoothstep(0, 110, safeDist);
      const landingFactor = smoothstep(
        totalLength - 180,
        totalLength,
        safeDist,
      );
      const stopBaseScale = isMobile
        ? 0.6 + 0.08 * takeoffFactor + 0.22 * landingFactor
        : 0.6 + 0.2 * takeoffFactor + 0.1 * landingFactor;
      const baseScale =
        stopBaseScale * (1 / (1 - elevation * (isMobile ? 0.16 : 0.24)));
      const scaleY = baseScale * (1 - landingFactor * 0.12);
      const finalAngle = computeFlightAngle(rawAngle, safeDist, landingFactor);

      const edgePad = isMobile
        ? Math.max(22, 28 * baseScale)
        : Math.min(geometry.width * 0.14, 26 * baseScale + 10);
      const planeX =
        safeDist <= 0.5 ? pt.x : clamp(pt.x, edgePad, geometry.width - edgePad);
      const planeY = safeDist <= 0.5 ? pt.y : pt.y - elevation * 5;

      const altitude = computeGroundAltitude(
        safeDist,
        totalLength,
        elevation,
        0,
      );
      const shadowScale = stopBaseScale * (1 + elevation * 0.12);
      const shadowAlpha = isDark
        ? clamp(0.3 - elevation * 0.12, 0.16, 0.3)
        : clamp(0.14 - elevation * 0.06, 0.08, 0.14);

      writeFlightNodes(
        planeX,
        planeY,
        finalAngle,
        baseScale,
        scaleY,
        planeX + altitude * (isMobile ? 0.35 : 0.55),
        planeY + altitude * (isMobile ? 0.55 : 0.85),
        shadowScale,
        shadowAlpha,
      );
      syncStopStamps(safeDist);
    };

    const scrubTween = gsap.to(proxy, {
      progress: 1,
      ease: "none",
      onUpdate: () => paintCompact(proxy.progress),
      scrollTrigger: {
        start: 0,
        end: getEndScroll,
        scrub: reducedMotion ? true : 0.08,
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          refreshMetrics(self.start, self.end);
          proxy.progress = self.progress;
          paintCompact(self.progress);
        },
      },
    });

    const initialProgress = scrubTween.scrollTrigger?.progress ?? 0;
    proxy.progress = initialProgress;
    paintCompact(initialProgress);
    planeLayer.style.opacity = "1";

    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains("dark");
      paintCompact(proxy.progress);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      scrubTween.scrollTrigger?.kill();
      scrubTween.kill();
      themeObserver.disconnect();
    };
  }

  trailClip.style.display = "";

  const getSignedCurvatureRoll = (dist: number, elevation: number) => {
    if (dist <= 16 || dist >= totalLength - 16) return 0;
    const prevA = sampleForwardAngle(pathLut, Math.max(0, dist - 85));
    const nextA = sampleForwardAngle(pathLut, Math.min(totalLength, dist + 85));
    const turn = ((nextA - prevA + 540) % 360) - 180;
    return clamp(turn / 85, -0.55, 0.55) * smoothstep(0.05, 0.35, elevation);
  };

  const proxy = { progress: 0 };

  const state = {
    dist: 0,
    prevDist: 0,
    angle: sampleForwardAngle(pathLut, 0),
    elevation: 0,
    roll: 0,
    altitude: 2,
    targetPtrX: 0,
    targetPtrY: 0,
    ptrX: 0,
    ptrY: 0,
    lastActivityMs: performance.now(),
    lastPlaneY: geometry.stops[0]?.y ?? 32,
    tickerActive: false,
  };

  const paintDesktop = (airspeed: number, idleDecay: number, nowMs: number) => {
    const safeDist = clamp(state.dist, 0, totalLength);
    const pt = samplePathPoint(pathLut, safeDist);
    const scrollY = window.scrollY;

    updateTrailClip(safeDist, pt.y);

    const takeoffFactor = smoothstep(0, 110, safeDist);
    const landingFactor = smoothstep(totalLength - 180, totalLength, safeDist);
    const sway = computeGliderSway(
      safeDist,
      totalLength,
      state.elevation,
      airspeed,
      idleDecay,
      nowMs,
    );
    const effectiveRoll = clamp(state.roll + sway.roll, -0.58, 0.58);

    const stopBaseScale = 0.6 + 0.2 * takeoffFactor + 0.1 * landingFactor;
    const perspective = 1 / (1 - state.elevation * 0.535);
    const baseScale = stopBaseScale * perspective;
    const scaleY =
      baseScale * (1 - Math.abs(effectiveRoll) * 0.14 - landingFactor * 0.12);
    const finalAngle = computeFlightAngle(
      state.angle,
      safeDist,
      landingFactor,
      sway.yawDeg,
    );

    if (
      Number.isNaN(cache.dartRoll) ||
      Math.abs(effectiveRoll - cache.dartRoll) >= 0.012 ||
      Math.abs(state.elevation - cache.dartElevation) >= 0.015
    ) {
      const dart = computePaperDartFrame(effectiveRoll, state.elevation);
      centerFold.setAttribute("d", dart.centerFoldD);
      keel.setAttribute("d", dart.keelD);
      topWing.setAttribute("d", dart.topWingD);
      bottomWing.setAttribute("d", dart.bottomWingD);
      topWing.setAttribute("fill", dart.topWingFill);
      bottomWing.setAttribute("fill", dart.bottomWingFill);
      centerFold.setAttribute("fill", dart.centerFoldFill);
      keel.setAttribute("fill", dart.keelFill);
      shadowPath.setAttribute("d", dart.shadowD);
      cache.dartRoll = effectiveRoll;
      cache.dartElevation = state.elevation;
    }

    const camX = geometry.width * 0.5;
    const camY = scrollY + viewportHeight * 0.5;
    const clampedRelY = clamp(
      pt.y - camY,
      -viewportHeight * 0.24,
      viewportHeight * 0.24,
    );
    const rad = finalAngle * DEG_TO_RAD;
    const swayDx = -Math.sin(rad) * sway.perp;
    const swayDy = Math.cos(rad) * sway.perp + sway.bobY;

    const edgePad = Math.min(geometry.width * 0.18, 28 * baseScale + 14);
    const planeX =
      safeDist <= 0.5
        ? pt.x
        : clamp(
            pt.x +
              (pt.x - camX) * (perspective - 1) * 0.18 -
              state.ptrX * 26 * state.elevation +
              swayDx,
            edgePad,
            geometry.width - edgePad,
          );
    const planeY =
      safeDist <= 0.5
        ? pt.y
        : pt.y +
          clampedRelY * (perspective - 1) * 0.2 -
          state.elevation * 22 -
          state.ptrY * 20 * state.elevation +
          swayDy;
    state.lastPlaneY = planeY;

    const rawDof = smoothstep(0.65, 1.0, state.elevation) * 0.9;
    const quantizedDof =
      rawDof > 0.6 ? "blur(0.85px)" : rawDof > 0.25 ? "blur(0.45px)" : "";
    if (quantizedDof !== cache.planeFilter) {
      planeNode.style.filter = quantizedDof;
      cache.planeFilter = quantizedDof;
    }

    const liveAltitude = Math.max(1.6, state.altitude - sway.bobY * 0.45);
    const shadowScale = stopBaseScale * (1 + state.elevation * 0.22);
    const shadowAlpha = isDark
      ? clamp(0.48 - state.elevation * 0.2, 0.24, 0.48)
      : clamp(0.24 - state.elevation * 0.1, 0.12, 0.24);

    writeFlightNodes(
      planeX,
      planeY,
      finalAngle,
      baseScale,
      scaleY,
      pt.x + liveAltitude * 1.05,
      pt.y + liveAltitude * 1.55,
      shadowScale,
      shadowAlpha,
    );
    syncStopStamps(safeDist);
  };

  const snapDesktop = (progress: number) => {
    const dist = getDistance(progress);
    state.dist = dist;
    state.prevDist = dist;
    state.angle = sampleForwardAngle(pathLut, dist);
    state.elevation = computeElevationArch(dist, lengths, hasTimeline, false);
    state.roll = getSignedCurvatureRoll(dist, state.elevation);
    state.altitude = computeGroundAltitude(
      dist,
      totalLength,
      state.elevation,
      0,
    );
    paintDesktop(0, 0, performance.now());
  };

  const stopTicker = () => {
    if (!state.tickerActive) return;
    gsap.ticker.remove(onTick);
    state.tickerActive = false;
  };

  const onTick = (_time: number, deltaTimeMs: number) => {
    const dt = clamp(deltaTimeMs / 16.6667, 0.25, 2.0);
    const nowMs = performance.now();

    const nextDist = getDistance(proxy.progress);
    const stepDist = nextDist - state.prevDist;
    state.prevDist = nextDist;
    state.dist = nextDist;
    const airspeed = clamp(Math.abs(stepDist) / Math.max(0.25, dt), 0, 18);

    const targetAngle = sampleForwardAngle(pathLut, state.dist);
    const angleDelta = ((targetAngle - state.angle + 540) % 360) - 180;
    const targetElevation = computeElevationArch(
      state.dist,
      lengths,
      hasTimeline,
      false,
    );
    const targetRoll = getSignedCurvatureRoll(state.dist, targetElevation);
    const targetAltitude = computeGroundAltitude(
      state.dist,
      totalLength,
      targetElevation,
      airspeed,
    );
    const ptrDiffX = state.targetPtrX - state.ptrX;
    const ptrDiffY = state.targetPtrY - state.ptrY;

    const settled =
      airspeed < 0.08 &&
      Math.abs(angleDelta) < 0.25 &&
      Math.abs(targetElevation - state.elevation) < 0.005 &&
      Math.abs(targetRoll - state.roll) < 0.005 &&
      Math.abs(targetAltitude - state.altitude) < 0.2 &&
      Math.abs(ptrDiffX) < 0.004 &&
      Math.abs(ptrDiffY) < 0.004;

    const idleElapsed = nowMs - state.lastActivityMs;
    const idleDecay =
      1 -
      smoothstep(
        IDLE_SWAY_HOLD_MS,
        IDLE_SWAY_HOLD_MS + IDLE_SWAY_FADE_MS,
        idleElapsed,
      );

    const scrollY = window.scrollY;
    const isPlaneVisible =
      state.lastPlaneY >= scrollY - 140 &&
      state.lastPlaneY <= scrollY + viewportHeight + 140;

    if (
      document.hidden ||
      (settled &&
        !(state.elevation > 0.04 && isPlaneVisible && idleDecay > 0.001))
    ) {
      state.angle = targetAngle;
      state.elevation = targetElevation;
      state.roll = targetRoll;
      state.altitude = computeGroundAltitude(
        state.dist,
        totalLength,
        state.elevation,
        0,
      );
      state.ptrX = state.targetPtrX;
      state.ptrY = state.targetPtrY;
      paintDesktop(0, 0, nowMs);
      stopTicker();
      return;
    }

    const kSmooth = dampFactor(0.24, dt);
    const kAngle = dampFactor(0.38, dt);
    const kPtr = dampFactor(0.12, dt);
    state.angle += angleDelta * kAngle;
    state.elevation += (targetElevation - state.elevation) * kSmooth;
    state.roll += (targetRoll - state.roll) * kSmooth;
    state.altitude += (targetAltitude - state.altitude) * kSmooth;
    state.ptrX += ptrDiffX * kPtr;
    state.ptrY += ptrDiffY * kPtr;

    paintDesktop(airspeed, idleDecay, nowMs);
  };

  const wakeDesktop = () => {
    state.lastActivityMs = performance.now();
    if (!state.tickerActive) {
      state.tickerActive = true;
      gsap.ticker.add(onTick);
      onTick(0, 16.6667);
    }
  };

  const scrubTween = gsap.to(proxy, {
    progress: 1,
    ease: "none",
    onUpdate: wakeDesktop,
    scrollTrigger: {
      start: 0,
      end: getEndScroll,
      scrub: 0.22,
      invalidateOnRefresh: true,
      onUpdate: wakeDesktop,
      onRefresh: (self) => {
        refreshMetrics(self.start, self.end);
        proxy.progress = self.progress;
        snapDesktop(self.progress);
      },
    },
  });

  const initialProgress = scrubTween.scrollTrigger?.progress ?? 0;
  proxy.progress = initialProgress;
  snapDesktop(initialProgress);
  planeLayer.style.opacity = "1";
  if (state.elevation > 0.04) {
    wakeDesktop();
  }

  const onVisibilityChange = () => {
    if (document.hidden) {
      stopTicker();
    } else if (state.elevation > 0.04) {
      wakeDesktop();
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    state.targetPtrX = clamp((e.clientX / viewportWidth - 0.5) * 2, -1, 1);
    state.targetPtrY = clamp((e.clientY / viewportHeight - 0.5) * 2, -1, 1);
    if (state.elevation > 0.03) wakeDesktop();
  };

  const onPointerLeave = () => {
    if (state.targetPtrX === 0 && state.targetPtrY === 0) return;
    state.targetPtrX = 0;
    state.targetPtrY = 0;
    if (state.elevation > 0.03) wakeDesktop();
  };

  const themeObserver = new MutationObserver(() => {
    isDark = document.documentElement.classList.contains("dark");
    paintDesktop(0, 0, performance.now());
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("pointerleave", onPointerLeave);
  document.addEventListener("visibilitychange", onVisibilityChange);

  return () => {
    stopTicker();
    scrubTween.scrollTrigger?.kill();
    scrubTween.kill();
    window.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("pointerleave", onPointerLeave);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    themeObserver.disconnect();
  };
}
