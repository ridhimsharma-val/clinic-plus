export interface ToothStageTargets {
  assemblyEl: HTMLDivElement;
  glowEl: HTMLDivElement;
  implantEl: HTMLDivElement;
  shadowEl: HTMLDivElement;
}

export interface ToothTransformPose {
  x: string;
  y: string;
  scale: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  opacity: number;
  glowOpacity: number;
}

export const HERO_TOOTH_POSE: Readonly<ToothTransformPose> = {
  x: '0vw',
  y: '-2.5vh',
  scale: 1.0,
  rotateX: 4,
  rotateY: -6,
  rotateZ: 0,
  opacity: 1,
  glowOpacity: 1,
};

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
