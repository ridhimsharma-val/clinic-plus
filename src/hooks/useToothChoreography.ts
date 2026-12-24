import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_TOOTH_STATE, resetToothState, toothState } from '../three/toothState';
import type { ToothMotionState } from '../three/toothState';

gsap.registerPlugin(ScrollTrigger);

interface ChoreographyWaypoint {
  selector: string;
  state: ToothMotionState;
}

const WAYPOINTS: ChoreographyWaypoint[] = [
  {
    selector: '#about',
    state: {
      targetX: -0.6,
      targetY: 0.04,
      scale: 0.88,
      rotX: 0.1,
      rotY: 0.55,
      rotZ: 0.12,
      implantOffset: 2.0,
      opacity: 1,
      glowOpacity: 0.92,
    },
  },
  {
    selector: '#services',
    state: {
      targetX: 0.6,
      targetY: 0.02,
      scale: 0.86,
      rotX: 0.14,
      rotY: -0.58,
      rotZ: -0.13,
      implantOffset: 2.0,
      opacity: 1,
      glowOpacity: 0.92,
    },
  },
  {
    selector: '#technology',
    state: {
      targetX: -0.6,
      targetY: 0.02,
      scale: 0.9,
      rotX: 0.22,
      rotY: 0.72,
      rotZ: 0.1,
      implantOffset: 2.0,
      opacity: 1,
      glowOpacity: 1.0,
    },
  },
  {
    selector: '#process',
    state: {
      targetX: 0.6,
      targetY: 0.02,
      scale: 0.84,
      rotX: 0.08,
      rotY: 2.4,
      rotZ: -0.11,
      implantOffset: 2.0,
      opacity: 1,
      glowOpacity: 0.9,
    },
  },
  {
    selector: '#results',
    state: {
      targetX: 0,
      targetY: 0.3,
      scale: 0.52,
      rotX: 0.08,
      rotY: 3.1,
      rotZ: 0,
      implantOffset: 2.0,
      opacity: 0,
      glowOpacity: 0,
    },
  },
  {
    selector: '#team',
    state: {
      targetX: -0.6,
      targetY: 0.02,
      scale: 0.86,
      rotX: 0.1,
      rotY: 3.65,
      rotZ: 0.1,
      implantOffset: 2.0,
      opacity: 1,
      glowOpacity: 0.92,
    },
  },
  {
    selector: '#stories',
    state: {
      targetX: 0,
      targetY: -0.18,
      scale: 0.56,
      rotX: 0.1,
      rotY: 4.05,
      rotZ: 0,
      implantOffset: 2.0,
      opacity: 0,
      glowOpacity: 0,
    },
  },
  {
    selector: '#plans-faq',
    state: {
      targetX: 0.6,
      targetY: 0.02,
      scale: 0.86,
      rotX: 0.1,
      rotY: 4.55,
      rotZ: -0.1,
      implantOffset: 2.0,
      opacity: 1,
      glowOpacity: 0.92,
    },
  },
  {
    selector: '#book',
    state: {
      targetX: 0,
      targetY: -0.22,
      scale: 0.56,
      rotX: 0.1,
      rotY: 5.2,
      rotZ: 0,
      implantOffset: 2.0,
      opacity: 0,
      glowOpacity: 0,
    },
  },
];

export function useToothChoreography(): void {
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    resetToothState();

    if (prefersReducedMotion) {
      return;
    }

    let isCleanedUp = false;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(min-width: 1024px)', () => {
        resetToothState();

        let previousState: ToothMotionState = { ...HERO_TOOTH_STATE };

        WAYPOINTS.forEach((waypoint) => {
          const triggerEl = document.querySelector(waypoint.selector);
          if (!triggerEl) {
            return;
          }

          const fromState = { ...previousState };
          const toState = { ...waypoint.state };

          gsap.fromTo(toothState, fromState, {
            ...toState,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: triggerEl,
              // Non-overlapping 52vh glide window so each section settles before the next enters
              start: 'top 88%',
              end: 'top 36%',
              scrub: 0.9,
              invalidateOnRefresh: true,
            },
          });

          previousState = toState;
        });
      });
    });

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!isCleanedUp) {
          ScrollTrigger.refresh();
        }
      });
    }

    return () => {
      isCleanedUp = true;
      ctx.revert();
      mm.revert();
      resetToothState();
    };
  }, []);
}
