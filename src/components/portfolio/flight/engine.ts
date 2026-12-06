import {
  clamp,
  computePaperDartFrame,
  type FlightGeometry,
  smoothstep,
} from "./geometry";

export interface FlightEngineNodes {
  container: HTMLElement;
  guide: SVGPathElement;
  trail: SVGPathElement;
  planeLayer: SVGGElement;
  planeNode: SVGGElement;
  planeBlur: SVGFEGaussianBlurElement;
  topWing: SVGPathElement;
  bottomWing: SVGPathElement;
  centerFold: SVGPathElement;
  keel: SVGPathElement;
  shadowNode: SVGGElement;
  shadowPath: SVGPathElement;
  shadowBlur: SVGFEGaussianBlurElement;
}

interface PathLookupTable {
  step: number;
  count: number;
  totalLength: number;
  xs: Float32Array;
  ys: Float32Array;
}

const LUT_STEP_PX = 8;
const IDLE_SWAY_HOLD_MS = 4500;
const IDLE_SWAY_FADE_MS = 1500;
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
  const exact = clamped / lut.step;
  const idx = Math.min(lut.count - 2, Math.floor(exact));
  const nextDist =
    idx === lut.count - 2 ? lut.totalLength : (idx + 1) * lut.step;
  const baseDist = idx * lut.step;
  const span = Math.max(0.001, nextDist - baseDist);
  const t = clamp((clamped - baseDist) / span, 0, 1);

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

function resolveTargetDistance(
  scrollY: number,
  maxScroll: number,
  viewportHeight: number,
  anchorYs: number[],
  lengths: number[],
  totalLength: number,
) {
  const scrollP = clamp(scrollY / maxScroll, 0, 1);
  if (scrollP <= 0.001) return 0;

  const focusOffset = viewportHeight * 0.36;
  const scrollAnchors: number[] = [0];
  for (let i = 1; i < anchorYs.length - 1; i++) {
    const raw = (anchorYs[i] - focusOffset) / maxScroll;
    const minAllowed = scrollAnchors[i - 1] + 0.04;
    const remaining = anchorYs.length - 1 - i;
    const maxAllowed = 1 - remaining * 0.04;
    scrollAnchors.push(clamp(raw, minAllowed, maxAllowed));
  }
  scrollAnchors.push(1);

  for (let i = 0; i < scrollAnchors.length - 1; i++) {
    const startS = scrollAnchors[i];
    const endS = scrollAnchors[i + 1];
    if (scrollP <= endS || i === scrollAnchors.length - 2) {
      const span = Math.max(0.0001, endS - startS);
      const t = clamp((scrollP - startS) / span, 0, 1);
      return lengths[i] + t * (lengths[i + 1] - lengths[i]);
    }
  }
  return totalLength;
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
      const span = Math.max(1, end - start);
      const t = clamp((dist - start) / span, 0, 1);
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

function computeGliderSway(
  dist: number,
  totalLength: number,
  elevation: number,
  airspeed: number,
  idleDecay: number,
  nowMs: number,
  reducedMotion: boolean,
) {
  if (reducedMotion || idleDecay <= 0.001) {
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
  } = nodes;

  const totalLength = guide.getTotalLength();
  if (totalLength <= 0) return () => {};

  const pathLut = buildPathLut(guide, totalLength);

  trail.style.strokeDasharray = `${totalLength}`;
  trail.style.strokeDashoffset = `${totalLength}`;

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
    .map((el) => ({
      el,
      index: Number(el.dataset.flightMidStop),
    }))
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
  const isCompact = geometry.width < 640;

  let viewportWidth = Math.max(1, window.innerWidth);
  let viewportHeight = Math.max(1, window.innerHeight);
  let maxScroll = Math.max(
    1,
    document.documentElement.scrollHeight - viewportHeight,
  );
  let isDark = document.documentElement.classList.contains("dark");

  const getSignedCurvatureRoll = (dist: number, elevation: number) => {
    if (reducedMotion || dist <= 16 || dist >= totalLength - 16) return 0;
    const prevA = sampleForwardAngle(pathLut, Math.max(0, dist - 85));
    const nextA = sampleForwardAngle(pathLut, Math.min(totalLength, dist + 85));
    const turn = ((nextA - prevA + 540) % 360) - 180;
    return clamp(turn / 85, -0.55, 0.55) * smoothstep(0.05, 0.35, elevation);
  };

  const initialDist = resolveTargetDistance(
    window.scrollY,
    maxScroll,
    viewportHeight,
    geometry.anchorYs,
    lengths,
    totalLength,
  );
  const initialElevation = computeElevationArch(
    initialDist,
    lengths,
    hasTimeline,
    reducedMotion,
  );

  const state = {
    dist: initialDist,
    targetDist: initialDist,
    velocity: 0,
    angle: sampleForwardAngle(pathLut, initialDist),
    elevation: initialElevation,
    roll: getSignedCurvatureRoll(initialDist, initialElevation),
    altitude: initialDist <= 6 ? 2 : 5 + initialElevation * 62,
    targetPtrX: 0,
    targetPtrY: 0,
    ptrX: 0,
    ptrY: 0,
    dofFilterActive: false,
    lastReached: -1,
    lastActivityMs: performance.now(),
    lastTickMs: performance.now(),
    rafId: null as number | null,
    lastPlaneY: 0,
  };

  const cache = {
    trailOffset: -1,
    dartRoll: Number.NaN,
    dartElevation: Number.NaN,
    planeTransform: "",
    shadowTransform: "",
    shadowBlur: "",
    shadowAlpha: "",
    dofBlur: "",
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
    if (reached === state.lastReached) return;
    state.lastReached = reached;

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

  const paint = (airspeed: number, idleDecay: number, nowMs: number) => {
    const safeDist = clamp(state.dist, 0, totalLength);
    const pt = samplePathPoint(pathLut, safeDist);
    const scrollY = window.scrollY;

    const nextTrailOffset = Math.max(0, totalLength - safeDist);
    if (Math.abs(nextTrailOffset - cache.trailOffset) >= 0.4) {
      trail.style.strokeDashoffset = `${nextTrailOffset.toFixed(1)}`;
      cache.trailOffset = nextTrailOffset;
    }

    const takeoffFactor = smoothstep(0, 140, safeDist);
    const landingFactor = smoothstep(totalLength - 180, totalLength, safeDist);
    const sway = computeGliderSway(
      safeDist,
      totalLength,
      state.elevation,
      airspeed,
      idleDecay,
      nowMs,
      reducedMotion,
    );
    const effectiveRoll = clamp(state.roll + sway.roll, -0.58, 0.58);

    const stopBaseScale = 0.6 + 0.2 * takeoffFactor + 0.1 * landingFactor;
    const zMax = isCompact ? 0.38 : 0.535;
    const perspective = 1 / (1 - state.elevation * zMax);
    const baseScale = stopBaseScale * perspective;
    const scaleY =
      baseScale * (1 - Math.abs(effectiveRoll) * 0.14 - landingFactor * 0.12);

    const landingAngleDelta = ((-4 - state.angle + 540) % 360) - 180;
    const finalAngle =
      state.angle +
      sway.yawDeg * (1 - landingFactor) +
      landingAngleDelta * landingFactor;

    if (
      Number.isNaN(cache.dartRoll) ||
      Math.abs(effectiveRoll - cache.dartRoll) >= 0.004 ||
      Math.abs(state.elevation - cache.dartElevation) >= 0.005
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
    const pxGain = (perspective - 1) * (isCompact ? 0.1 : 0.18);
    const pyGain = (perspective - 1) * (isCompact ? 0.14 : 0.2);
    const pointerShiftX = -state.ptrX * 26 * state.elevation;
    const pointerShiftY = -state.ptrY * 20 * state.elevation;

    const rad = finalAngle * DEG_TO_RAD;
    const swayDx = -Math.sin(rad) * sway.perp;
    const swayDy = Math.cos(rad) * sway.perp + sway.bobY;

    const edgePad = Math.min(geometry.width * 0.18, 28 * baseScale + 14);
    const planeX = clamp(
      pt.x + (pt.x - camX) * pxGain + pointerShiftX + swayDx,
      edgePad,
      geometry.width - edgePad,
    );
    const rawPlaneY =
      pt.y +
      clampedRelY * pyGain -
      state.elevation * (isCompact ? 12 : 22) +
      pointerShiftY +
      swayDy;
    // Prevent clipping past top browser bezel on instant scroll flicks.
    const planeY = Math.max(rawPlaneY, scrollY + 28);
    state.lastPlaneY = planeY;

    const nextPlaneTransform = `translate(${planeX.toFixed(1)}, ${planeY.toFixed(1)}) rotate(${finalAngle.toFixed(1)}) scale(${baseScale.toFixed(3)}, ${scaleY.toFixed(3)})`;
    if (nextPlaneTransform !== cache.planeTransform) {
      planeNode.setAttribute("transform", nextPlaneTransform);
      cache.planeTransform = nextPlaneTransform;
    }

    const rawDofBlur = reducedMotion
      ? 0
      : smoothstep(0.62, 1.0, state.elevation) * (isCompact ? 0.55 : 0.95);
    const dofBlur = Math.round(rawDofBlur / 0.15) * 0.15;
    if (dofBlur > 0.04) {
      if (!state.dofFilterActive) {
        planeNode.setAttribute("filter", "url(#origami-dof-blur)");
        state.dofFilterActive = true;
      }
      const nextDof = dofBlur.toFixed(2);
      if (nextDof !== cache.dofBlur) {
        planeBlur.setAttribute("stdDeviation", nextDof);
        cache.dofBlur = nextDof;
      }
    } else if (state.dofFilterActive) {
      planeNode.removeAttribute("filter");
      state.dofFilterActive = false;
      cache.dofBlur = "";
    }

    const liveAltitude = Math.max(1.6, state.altitude - sway.bobY * 0.45);
    const shadowDx = liveAltitude * (isCompact ? 0.72 : 1.05);
    const shadowDy = liveAltitude * (isCompact ? 1.1 : 1.55);
    const shadowScale = stopBaseScale * (1 + state.elevation * 0.22);
    const nextShadowTransform = `translate(${(pt.x + shadowDx).toFixed(1)}, ${(pt.y + shadowDy).toFixed(1)}) rotate(${finalAngle.toFixed(1)}) scale(${shadowScale.toFixed(3)}, ${(shadowScale * 0.88).toFixed(3)})`;
    if (nextShadowTransform !== cache.shadowTransform) {
      shadowNode.setAttribute("transform", nextShadowTransform);
      cache.shadowTransform = nextShadowTransform;
    }

    // Quantize shadow blur to 0.5px steps driven by elevation so sway never re-rasterizes the filter.
    const shadowBlurVal =
      Math.round(clamp(1.0 + state.elevation * 5.0, 1.0, 6.0) * 2) / 2;
    const nextShadowBlur = shadowBlurVal.toFixed(1);
    if (nextShadowBlur !== cache.shadowBlur) {
      shadowBlur.setAttribute("stdDeviation", nextShadowBlur);
      cache.shadowBlur = nextShadowBlur;
    }

    const nextShadowAlpha = (
      isDark
        ? clamp(0.52 - state.elevation * 0.22, 0.28, 0.52)
        : clamp(0.26 - state.elevation * 0.11, 0.14, 0.26)
    ).toFixed(2);
    if (nextShadowAlpha !== cache.shadowAlpha) {
      shadowPath.setAttribute("opacity", nextShadowAlpha);
      cache.shadowAlpha = nextShadowAlpha;
    }

    syncStopStamps(safeDist);
  };

  const tick = (nowMs: number) => {
    const dt = clamp((nowMs - state.lastTickMs) / 16.6667, 0.25, 2.0);
    state.lastTickMs = nowMs;

    const diff = state.targetDist - state.dist;
    state.velocity = (state.velocity + diff * 0.125 * dt) * 0.54 ** dt;
    const airspeed = Math.abs(state.velocity);

    const targetAngle = sampleForwardAngle(pathLut, state.dist);
    const angleDelta = ((targetAngle - state.angle + 540) % 360) - 180;
    const targetElevation = computeElevationArch(
      state.dist,
      lengths,
      hasTimeline,
      reducedMotion,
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
      Math.abs(diff) < 0.25 &&
      airspeed < 0.06 &&
      Math.abs(angleDelta) < 0.2 &&
      Math.abs(targetElevation - state.elevation) < 0.004 &&
      Math.abs(targetRoll - state.roll) < 0.004 &&
      Math.abs(targetAltitude - state.altitude) < 0.15 &&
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

    const shouldHoverFloat =
      !reducedMotion &&
      !document.hidden &&
      state.elevation > 0.04 &&
      isPlaneVisible &&
      idleDecay > 0.001;

    if (reducedMotion || (settled && !shouldHoverFloat)) {
      state.dist = state.targetDist;
      state.velocity = 0;
      state.angle = sampleForwardAngle(pathLut, state.dist);
      state.elevation = computeElevationArch(
        state.dist,
        lengths,
        hasTimeline,
        reducedMotion,
      );
      state.roll = getSignedCurvatureRoll(state.dist, state.elevation);
      state.ptrX = state.targetPtrX;
      state.ptrY = state.targetPtrY;
      state.altitude = computeGroundAltitude(
        state.dist,
        totalLength,
        state.elevation,
        0,
      );
      paint(0, 0, nowMs);
      state.rafId = null;
      return;
    }

    if (!settled) {
      const k18 = dampFactor(0.18, dt);
      const k10 = dampFactor(0.1, dt);
      state.dist = clamp(state.dist + state.velocity * dt, 0, totalLength);
      state.angle += angleDelta * dampFactor(0.28, dt);
      state.elevation += (targetElevation - state.elevation) * k18;
      state.roll += (targetRoll - state.roll) * k18;
      state.altitude += (targetAltitude - state.altitude) * k18;
      state.ptrX += ptrDiffX * k10;
      state.ptrY += ptrDiffY * k10;
    }

    paint(airspeed, idleDecay, nowMs);
    state.rafId = window.requestAnimationFrame(tick);
  };

  const scheduleTick = () => {
    if (state.rafId === null) {
      state.lastTickMs = performance.now();
      state.rafId = window.requestAnimationFrame(tick);
    }
  };

  const onScroll = () => {
    state.lastActivityMs = performance.now();
    state.targetDist = resolveTargetDistance(
      window.scrollY,
      maxScroll,
      viewportHeight,
      geometry.anchorYs,
      lengths,
      totalLength,
    );
    scheduleTick();
  };

  const onResize = () => {
    viewportWidth = Math.max(1, window.innerWidth);
    viewportHeight = Math.max(1, window.innerHeight);
    maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - viewportHeight,
    );
  };

  const onVisibilityChange = () => {
    if (document.hidden && state.rafId !== null) {
      window.cancelAnimationFrame(state.rafId);
      state.rafId = null;
    } else if (!document.hidden && state.elevation > 0.04) {
      state.lastActivityMs = performance.now();
      scheduleTick();
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (reducedMotion || isCompact || e.pointerType !== "mouse") return;
    state.targetPtrX = clamp((e.clientX / viewportWidth - 0.5) * 2, -1, 1);
    state.targetPtrY = clamp((e.clientY / viewportHeight - 0.5) * 2, -1, 1);
    if (state.elevation > 0.03) {
      state.lastActivityMs = performance.now();
      scheduleTick();
    }
  };

  const onPointerLeave = () => {
    if (state.targetPtrX === 0 && state.targetPtrY === 0) return;
    state.targetPtrX = 0;
    state.targetPtrY = 0;
    if (state.elevation > 0.03) {
      state.lastActivityMs = performance.now();
      scheduleTick();
    }
  };

  const themeObserver = new MutationObserver(() => {
    isDark = document.documentElement.classList.contains("dark");
    paint(0, 0, performance.now());
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });

  paint(0, 1, performance.now());
  planeLayer.style.opacity = "1";
  if (!reducedMotion && state.elevation > 0.04) {
    scheduleTick();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("pointerleave", onPointerLeave);
  document.addEventListener("visibilitychange", onVisibilityChange);

  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("pointerleave", onPointerLeave);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    themeObserver.disconnect();
    if (state.rafId !== null) window.cancelAnimationFrame(state.rafId);
  };
}
