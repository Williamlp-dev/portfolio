const STOP_IDS = ["launch", "projects", "work", "contact"] as const;

export const FLIGHT_LAUNCH_DEADZONE_PX = 8;

export const PLANE_OUTLINE_D =
  "M 34 0 L -22 -13.5 L -26 -11 L -22 0 L -26 11 L -22 13.5 Z";
export const PLANE_CREASE_D =
  "M 34 0 L -22 0 M -9 0 L -22 -13.5 M -9 0 L -22 13.5";

interface FlightStopPoint {
  id: string;
  x: number;
  y: number;
}

interface FlightMilestonePoint {
  code: string;
  x: number;
  y: number;
}

export interface FlightGeometry {
  width: number;
  height: number;
  fullPath: string;
  segmentPaths: string[];
  stops: FlightStopPoint[];
  anchorYs: number[];
  milestones: FlightMilestonePoint[];
}

export interface PaperDartFrame {
  centerFoldD: string;
  keelD: string;
  topWingD: string;
  bottomWingD: string;
  shadowD: string;
  topWingFill: string;
  bottomWingFill: string;
  centerFoldFill: string;
  keelFill: string;
}

export function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerpHex(hexA: string, hexB: string, t: number) {
  const ratio = clamp(t, 0, 1);
  const a = Number.parseInt(hexA.slice(1), 16);
  const b = Number.parseInt(hexB.slice(1), 16);
  const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, ratio));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, ratio));
  const bl = Math.round(lerp(a & 255, b & 255, ratio));
  return `#${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}`;
}

function fmt(n: number) {
  return n.toFixed(1);
}

function symmetricS(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  maxHandle?: number,
) {
  const dy = Math.max(40, y2 - y1);
  const h = maxHandle ? Math.min(dy * 0.42, maxHandle) : dy * 0.52;
  return `C ${fmt(x1)} ${fmt(y1 + h)}, ${fmt(x2)} ${fmt(y2 - h)}, ${fmt(x2)} ${fmt(y2)}`;
}

export function computePaperDartFrame(
  roll: number,
  elevation: number,
): PaperDartFrame {
  const tScale = 1 - roll * 0.28;
  const bScale = 1 + roll * 0.28;
  const ltX = -22 + roll * 2.0;
  const ltY = -13.5 * tScale;
  const lbX = -26 + roll * 2.0;
  const lbY = -11 * tScale;
  const rtX = -22 - roll * 2.0;
  const rtY = 13.5 * bScale;
  const rbX = -26 - roll * 2.0;
  const rbY = 11 * bScale;

  const lightLift = clamp(elevation * 0.7 - roll * 0.45, 0, 1);
  const shadeDepth = clamp(elevation * 0.6 + roll * 0.45, 0, 1);

  return {
    centerFoldD: `M -9 0 L ${fmt(ltX)} ${fmt(ltY)} L ${fmt(lbX)} ${fmt(lbY)} L -22 0 Z`,
    keelD: `M -9 0 L -22 0 L ${fmt(rbX)} ${fmt(rbY)} L ${fmt(rtX)} ${fmt(rtY)} Z`,
    topWingD: `M 34 0 L ${fmt(ltX)} ${fmt(ltY)} L -9 0 Z`,
    bottomWingD: `M 34 0 L -9 0 L ${fmt(rtX)} ${fmt(rtY)} Z`,
    shadowD: `M 34 0 L ${fmt(ltX)} ${fmt(ltY)} L ${fmt(lbX)} ${fmt(lbY)} L -22 0 L ${fmt(rbX)} ${fmt(rbY)} L ${fmt(rtX)} ${fmt(rtY)} Z`,
    topWingFill: lerpHex("#fafafa", "#ffffff", lightLift),
    bottomWingFill: lerpHex("#f5f4f0", "#eae7e1", shadeDepth),
    centerFoldFill: lerpHex("#d7d4cd", "#c2beb6", shadeDepth),
    keelFill: lerpHex("#e6e3dc", "#d3cfc7", lightLift),
  };
}

export function buildFlightGeometry(
  container: HTMLElement,
): FlightGeometry | null {
  const width = container.clientWidth;
  const height = container.offsetHeight;
  if (width < 200 || height < 400) return null;

  const containerRect = container.getBoundingClientRect();
  const projectArticles = Array.from(
    container.querySelectorAll<HTMLElement>("#projects article"),
  );
  const sharkRect = projectArticles[1]?.getBoundingClientRect() ?? null;
  const stackRect =
    container.querySelector<HTMLElement>("#stack")?.getBoundingClientRect() ??
    null;

  const stops: FlightStopPoint[] = [];
  for (const id of STOP_IDS) {
    const el = container.querySelector<HTMLElement>(
      `[data-flight-stop="${id}"]`,
    );
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;

    stops.push({
      id,
      x: rect.left + rect.width / 2 - containerRect.left,
      y: rect.top + rect.height / 2 - containerRect.top,
    });
  }

  const stopMap = new Map(stops.map((s) => [s.id, s]));
  const sLaunch = stopMap.get("launch");
  const sProjects = stopMap.get("projects");
  const sWork = stopMap.get("work");
  const sContact = stopMap.get("contact");
  if (!sLaunch || !sProjects || !sWork || !sContact) return null;

  const milestones: FlightMilestonePoint[] = [];
  const milestoneEls = Array.from(
    container.querySelectorAll<HTMLElement>("[data-flight-milestone]"),
  );
  for (const el of milestoneEls) {
    const code = el.dataset.flightMilestone;
    if (!code) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;
    milestones.push({
      code,
      x: rect.left + rect.width / 2 - containerRect.left,
      y: rect.top + rect.height / 2 - containerRect.top,
    });
  }

  const timelineEnd =
    milestones.length > 0 ? milestones[milestones.length - 1] : sWork;
  const hasTimeline = milestones.length > 0 && timelineEnd.y > sWork.y + 20;

  const isMobile = width < 768;
  const margin = clamp(width * 0.04, 14, 56);
  // Keep enough inset on mobile so wings and nose never clip outside the viewport edge.
  const rightFlank = isMobile
    ? width - 24
    : sharkRect
      ? Math.min(width - 24, sharkRect.right - containerRect.left + 26)
      : width - margin;

  const heroArcX = isMobile
    ? width - 28
    : clamp(
        Math.max(sLaunch.x + 160, width * 0.58),
        sLaunch.x + 90,
        rightFlank - 32,
      );
  const heroArcY = lerp(sLaunch.y, sProjects.y, isMobile ? 0.48 : 0.52);

  const sharkTop = sharkRect
    ? sharkRect.top - containerRect.top
    : lerp(sProjects.y, sWork.y, 0.45);
  const sharkBottom = sharkRect
    ? sharkRect.bottom - containerRect.top
    : lerp(sProjects.y, sWork.y, 0.82);
  const sharkMidY = clamp(
    lerp(sharkTop, sharkBottom, 0.5),
    sProjects.y + 120,
    sWork.y - 120,
  );

  const exitAnchor = hasTimeline ? timelineEnd : sWork;
  const stackTop = stackRect
    ? stackRect.top - containerRect.top
    : lerp(exitAnchor.y, sContact.y, 0.45);
  const stackBottom = stackRect
    ? stackRect.bottom - containerRect.top
    : lerp(exitAnchor.y, sContact.y, 0.78);
  const stackMidY = clamp(
    lerp(stackTop, stackBottom, 0.5),
    exitAnchor.y + 110,
    sContact.y - (isMobile ? 130 : 230),
  );

  const approachX = isMobile
    ? clamp(sContact.x - 86, width * 0.36, sContact.x - 42)
    : clamp(sContact.x - 170, margin + 24, width * 0.54);
  const flareTopY = isMobile
    ? clamp(
        Math.max(stackBottom + 14, sContact.y - 68),
        stackMidY + 80,
        sContact.y - 36,
      )
    : clamp(sContact.y - 116, stackMidY + 110, sContact.y - 68);

  const curveMaxHandle = isMobile ? 180 : undefined;

  const launchDx = heroArcX - sLaunch.x;
  const launchHandleX = clamp(launchDx * 0.2, 28, 56);
  const launchDropY = clamp(launchHandleX * 0.25, 6, 14);
  const launchBendY = lerp(sLaunch.y + 42, heroArcY, 0.28);
  const seg0 = [
    `M ${fmt(sLaunch.x)} ${fmt(sLaunch.y)}`,
    `C ${fmt(sLaunch.x + launchHandleX)} ${fmt(sLaunch.y + launchDropY)}, ${fmt(heroArcX)} ${fmt(launchBendY)}, ${fmt(heroArcX)} ${fmt(heroArcY)}`,
    symmetricS(heroArcX, heroArcY, sProjects.x, sProjects.y, curveMaxHandle),
  ].join(" ");

  const seg1 = [
    `M ${fmt(sProjects.x)} ${fmt(sProjects.y)}`,
    symmetricS(sProjects.x, sProjects.y, rightFlank, sharkMidY, curveMaxHandle),
    symmetricS(rightFlank, sharkMidY, sWork.x, sWork.y, curveMaxHandle),
  ].join(" ");

  const segTimeline = hasTimeline
    ? [
        `M ${fmt(sWork.x)} ${fmt(sWork.y)}`,
        ...milestones.map((m) => `L ${fmt(sWork.x)} ${fmt(m.y)}`),
      ].join(" ")
    : null;

  const flareDx = Math.max(40, sContact.x - approachX);
  const flareDy = Math.max(48, sContact.y - flareTopY);
  const segExit = [
    `M ${fmt(sWork.x)} ${fmt(exitAnchor.y)}`,
    symmetricS(sWork.x, exitAnchor.y, rightFlank, stackMidY, curveMaxHandle),
    symmetricS(rightFlank, stackMidY, approachX, flareTopY, curveMaxHandle),
    `C ${fmt(approachX)} ${fmt(flareTopY + flareDy * 0.58)}, ${fmt(sContact.x - flareDx * 0.58)} ${fmt(sContact.y)}, ${fmt(sContact.x)} ${fmt(sContact.y)}`,
  ].join(" ");

  const segmentPaths = segTimeline
    ? [seg0, seg1, segTimeline, segExit]
    : [seg0, seg1, segExit];
  const anchorYs = segTimeline
    ? [sLaunch.y, sProjects.y, sWork.y, exitAnchor.y, sContact.y]
    : [sLaunch.y, sProjects.y, sWork.y, sContact.y];

  const fullPath = [
    seg0,
    ...segmentPaths
      .slice(1)
      .map((s) => s.replace(/^M\s+[\d.-]+\s+[\d.-]+\s*/, "")),
  ].join(" ");

  return {
    width,
    height,
    fullPath,
    segmentPaths,
    stops,
    anchorYs,
    milestones,
  };
}
