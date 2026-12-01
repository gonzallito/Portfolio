export type MinifigPose =
  | 'hero'
  | 'companion'
  | 'seated'
  | 'center-spiral'
  | 'sliding'
  | 'signpost';

export interface SectionWeights {
  activeSection: number; // 0..5
  pose: MinifigPose;
  // Continuous normalized progress within each section [0..1]
  heroProgress: number;
  projectsProgress: number;
  toolkitProgress: number;
  lifeProgress: number;
  roadProgress: number;
  contactProgress: number;
}

export interface SectionBounds {
  top: number;
  height: number;
}

export interface CarouselCardTransform {
  index: number;
  angleRad: number;
  x: number;
  y: number;
  z: number;
  rotateYDeg: number;
  scale: number;
  opacity: number;
  zIndex: number;
  isFront: boolean;
}

export interface SpiralPhotoTransform {
  index: number;
  x: number;
  y: number;
  z: number;
  rotateYRad: number;
  scale: number;
  opacity: number;
}

export interface RoadCheckpointResult {
  activeIndex: number;
  illuminations: number[];
  trackProgress: number;
  figurePos: { x: number; y: number; z: number };
  figureTiltX: number;
}

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Computes section progress & target LEGO minifigure pose given scrollY,
 * viewportHeight, and the 6 measured DOM section bounds.
 */
export function computeSectionWeights(
  scrollY: number,
  viewportHeight: number,
  bounds: SectionBounds[],
): SectionWeights {
  const vh = Math.max(viewportHeight, 1);
  const probeY = scrollY + vh * 0.42;

  const progressFor = (idx: number): number => {
    const b = bounds[idx];
    if (!b || b.height <= 0) return 0;
    return clamp01((probeY - b.top) / b.height);
  };

  let activeSection = 0;
  for (let i = 0; i < bounds.length; i++) {
    if (probeY >= bounds[i].top) {
      activeSection = i;
    }
  }

  const poseBySection: MinifigPose[] = [
    'hero',
    'companion',
    'seated',
    'center-spiral',
    'sliding',
    'signpost',
  ];

  // For Life (section 3, pinned runway), measure progress from top entering viewport
  const lifeBounds = bounds[3];
  let lifeProgress = 0;
  if (lifeBounds && lifeBounds.height > vh) {
    lifeProgress = clamp01((scrollY - lifeBounds.top) / (lifeBounds.height - vh));
  } else {
    lifeProgress = progressFor(3);
  }

  return {
    activeSection,
    pose: poseBySection[activeSection] ?? 'hero',
    heroProgress: progressFor(0),
    projectsProgress: progressFor(1),
    toolkitProgress: progressFor(2),
    lifeProgress,
    roadProgress: progressFor(4),
    contactProgress: progressFor(5),
  };
}

/**
 * Computes 3D cylinder carousel card placements for `total` items around a horizontal cylinder.
 */
export function computeCarouselCardTransform(
  index: number,
  total: number,
  rotationOffsetRad: number,
  radius: number,
): CarouselCardTransform {
  const safeTotal = Math.max(total, 1);
  const step = (Math.PI * 2) / safeTotal;
  const rawAngle = index * step + rotationOffsetRad;
  // Normalize angle to [-PI, PI]
  const angleRad = Math.atan2(Math.sin(rawAngle), Math.cos(rawAngle));

  const x = Math.sin(angleRad) * radius;
  const z = Math.cos(angleRad) * radius - radius; // front card sits at z = 0
  const cosVal = Math.cos(angleRad); // 1 at front, -1 at back
  const normalizedDepth = (cosVal + 1) * 0.5; // 0..1

  const scale = lerp(0.7, 1.0, Math.pow(normalizedDepth, 1.3));
  const opacity = cosVal < -0.35 ? 0.14 : lerp(0.4, 1.0, Math.pow(normalizedDepth, 1.1));
  const y = (1 - normalizedDepth) * 14;
  const rotateYDeg = (angleRad * 180) / Math.PI;
  const zIndex = Math.round(normalizedDepth * 100);

  return {
    index,
    angleRad,
    x,
    y,
    z,
    rotateYDeg,
    scale,
    opacity,
    zIndex,
    isFront: Math.abs(angleRad) < step * 0.45,
  };
}

/**
 * Returns the nearest front-facing card index for a cylinder rotation offset.
 */
export function getFrontCarouselIndex(total: number, rotationOffsetRad: number): number {
  const safeTotal = Math.max(total, 1);
  const step = (Math.PI * 2) / safeTotal;
  const rawIndex = Math.round(-rotationOffsetRad / step);
  return ((rawIndex % safeTotal) + safeTotal) % safeTotal;
}

/**
 * Computes 3D helical spiral coordinates around a center standing LEGO minifigure.
 */
export function computeSpiralPhotoTransform(
  index: number,
  total: number,
  scrollSpin: number,
  dragSpin: number,
  radius = 3.1,
  verticalSpan = 4.4,
): SpiralPhotoTransform {
  const safeTotal = Math.max(total, 1);
  const t = safeTotal === 1 ? 0.5 : index / (safeTotal - 1);
  // 1.35 full turns across the spiral ribbon, phase-offset so cards frame the center figure
  const baseTheta = 0.72 + t * Math.PI * 2 * 1.35;
  const theta = baseTheta + scrollSpin + dragSpin;

  const x = Math.sin(theta) * radius;
  const z = Math.cos(theta) * radius;
  // Scroll gently elevates/descends the spiral ribbon past center
  const ribbonShift = ((scrollSpin / (Math.PI * 2)) * 1.1) % 2.4;
  const y = (0.5 - t) * verticalSpan + ribbonShift * 0.35;

  // Face outward from the center axis while tilted nicely toward camera
  const rotateYRad = theta;
  const depthFactor = clamp01((z + radius) / (2 * radius));
  const scale = lerp(0.78, 1.08, depthFactor);
  const opacity = lerp(0.65, 1.0, depthFactor);

  return {
    index,
    x,
    y,
    z,
    rotateYRad,
    scale,
    opacity,
  };
}

/**
 * Computes the 3D perspective "Page Road" descent coordinates and checkpoint illumination.
 */
export function computeRoadCheckpointState(
  roadProgress: number,
  checkpointCount = 5,
): RoadCheckpointResult {
  const p = clamp01(roadProgress);
  const trackProgress = smoothstep(0.05, 0.92, p);

  // Road descends along -Y and forward along +Z before flattening cleanly
  const z = lerp(-4.2, 3.6, trackProgress);
  const slopeEnd = smoothstep(0.75, 1.0, trackProgress);
  const y = lerp(0.55, -1.35, trackProgress) + slopeEnd * 0.1;
  const x = Math.sin(trackProgress * Math.PI * 2) * 0.14;
  const figureTiltX = lerp(0.28, 0.04, slopeEnd);

  const illuminations: number[] = [];
  let activeIndex = 0;
  let bestScore = -1;

  for (let i = 0; i < checkpointCount; i++) {
    const center = (i + 0.5) / checkpointCount;
    const dist = Math.abs(p - center);
    const weight = clamp01(1 - dist / (0.85 / checkpointCount));
    illuminations.push(weight);
    if (weight > bestScore) {
      bestScore = weight;
      activeIndex = i;
    }
  }

  return {
    activeIndex,
    illuminations,
    trackProgress,
    figurePos: { x, y, z },
    figureTiltX,
  };
}
