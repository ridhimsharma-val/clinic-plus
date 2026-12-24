export interface ToothStageTargets {
  assemblyEl: HTMLDivElement;
  glowEl: HTMLDivElement;
  implantEl: HTMLDivElement;
  shadowEl: HTMLDivElement;
}

export interface ToothTransformPose {
  x: number;
  y: string;
  scale: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  opacity: number;
  glowOpacity: number;
}

export const HERO_TOOTH_POSE: Readonly<ToothTransformPose> = {
  x: 0,
  y: '-9vh',
  scale: 0.88,
  rotateX: 3,
  rotateY: -5,
  rotateZ: 0,
  opacity: 1,
  glowOpacity: 1,
};

export function getHeroToothPose(): ToothTransformPose {
  if (typeof window === 'undefined') {
    return { ...HERO_TOOTH_POSE };
  }
  if (window.innerHeight <= 760) {
    return { ...HERO_TOOTH_POSE, y: '-10vh', scale: 0.8 };
  }
  if (window.innerWidth >= 1280) {
    return { ...HERO_TOOTH_POSE, y: '-9vh', scale: 0.88 };
  }
  return { ...HERO_TOOTH_POSE, y: '-10vh', scale: 0.82 };
}

let activeTargets: ToothStageTargets | null = null;
const targetListeners = new Set<(targets: ToothStageTargets | null) => void>();

export function setToothStageTargets(targets: ToothStageTargets | null): void {
  activeTargets = targets;
  targetListeners.forEach((listener) => listener(targets));
}

export function getToothStageTargets(): ToothStageTargets | null {
  return activeTargets;
}

export function subscribeToothStageTargets(
  listener: (targets: ToothStageTargets | null) => void,
): () => void {
  targetListeners.add(listener);
  return () => {
    targetListeners.delete(listener);
  };
}
