export interface ToothMotionState {
  targetX: number; // normalized horizontal screen fraction: -1 (left) to +1 (right)
  targetY: number; // vertical viewport offset: -1 to +1
  scale: number; // uniform model scale (default 1.0)
  rotX: number; // radians
  rotY: number; // radians
  rotZ: number; // radians (subtle 6–10 deg glide tilt)
  implantOffset: number; // 0 = seated inside crown, 1 = dropped slightly below (hero exploded look), 2 = retracted & hidden
  opacity: number; // 0 to 1 smooth fade for dark/full-width pause bands
  glowOpacity: number; // syncs an ambient ice-periwinkle radial CSS glow behind the canvas
}

export const HERO_TOOTH_STATE: Readonly<ToothMotionState> = {
  targetX: 0,
  targetY: -0.02,
  scale: 1.0,
  rotX: 0.14,
  rotY: -0.35,
  rotZ: -0.08,
  implantOffset: 0.75,
  opacity: 1,
  glowOpacity: 1,
};

/**
 * Shared mutable animation target updated by GSAP ScrollTrigger choreography.
 * Kept outside React state so 60fps scroll updates trigger zero React re-renders.
 */
export const toothState: ToothMotionState = {
  ...HERO_TOOTH_STATE,
};

export function resetToothState(): void {
  Object.assign(toothState, HERO_TOOTH_STATE);
}
