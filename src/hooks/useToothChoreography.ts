import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_TOOTH_STATE, resetToothState, toothState } from '../three/toothState';
import type { ToothMotionState } from '../three/toothState';

gsap.registerPlugin(ScrollTrigger);

type MotionPoseWithoutImplant = Omit<ToothMotionState, 'implantOffset'>;

interface ChoreographyWaypoint {
  selector: string;
  start: string;
  end: string;
  state: MotionPoseWithoutImplant;
}

const HERO_POSE: MotionPoseWithoutImplant = {
  targetX: HERO_TOOTH_STATE.targetX,
  targetY: HERO_TOOTH_STATE.targetY,
  scale: HERO_TOOTH_STATE.scale,
  rotX: HERO_TOOTH_STATE.rotX,
  rotY: HERO_TOOTH_STATE.rotY,
  rotZ: HERO_TOOTH_STATE.rotZ,
  opacity: HERO_TOOTH_STATE.opacity,
  glowOpacity: HERO_TOOTH_STATE.glowOpacity,
};

const WAYPOINTS: ChoreographyWaypoint[] = [
  {
    selector: '#about',
    start: 'top 90%',
    end: 'top 38%',
    state: {
      targetX: -0.6,
      targetY: 0.04,
      scale: 0.88,
      rotX: 0.1,
      rotY: 0.55,
      rotZ: 0.12,
      opacity: 1,
      glowOpacity: 0.92,
    },
  },
  {
    selector: '#services',
    start: 'top 88%',
    end: 'top 36%',
    state: {
      targetX: 0.6,
      targetY: 0.02,
      scale: 0.86,
      rotX: 0.14,
      rotY: -0.58,
      rotZ: -0.13,
      opacity: 1,
      glowOpacity: 0.92,
    },
  },
  {
    selector: '#technology',
    start: 'top 88%',
    end: 'top 36%',
    state: {
      targetX: -0.6,
      targetY: 0.02,
      scale: 0.9,
      rotX: 0.22,
      rotY: 0.72,
      rotZ: 0.1,
      opacity: 1,
      glowOpacity: 1.0,
    },
  },
  {
    selector: '#process',
    start: 'top 88%',
    end: 'top 36%',
    state: {
      targetX: 0.6,
      targetY: 0.02,
      scale: 0.84,
      rotX: 0.08,
      rotY: 2.4,
      rotZ: -0.11,
      opacity: 1,
      glowOpacity: 0.9,
    },
  },
  {
    // Fade smoothly to 0 BEFORE #results top reaches the crown
    selector: '#results',
    start: 'top 96%',
    end: 'top 70%',
    state: {
      targetX: 0,
      targetY: 0.3,
      scale: 0.52,
      rotX: 0.08,
      rotY: 3.1,
      rotZ: 0,
      opacity: 0,
      glowOpacity: 0,
    },
  },
  {
    // Fade back in ONLY AFTER #results bottom clears the crown
    selector: '#team',
    start: 'top 34%',
    end: 'top 14%',
    state: {
      targetX: -0.6,
      targetY: 0.02,
      scale: 0.86,
      rotX: 0.1,
      rotY: 3.65,
      rotZ: 0.1,
      opacity: 1,
      glowOpacity: 0.92,
    },
  },
  {
    // Fade smoothly to 0 BEFORE #stories dark border touches the crown
    selector: '#stories',
    start: 'top 96%',
    end: 'top 70%',
    state: {
      targetX: 0,
      targetY: -0.18,
      scale: 0.56,
      rotX: 0.1,
      rotY: 4.05,
      rotZ: 0,
      opacity: 0,
      glowOpacity: 0,
    },
  },
  {
    // Fade back in ONLY AFTER #stories bottom clears the crown
    selector: '#plans-faq',
    start: 'top 34%',
    end: 'top 14%',
    state: {
      targetX: 0.6,
      targetY: 0.02,
      scale: 0.86,
      rotX: 0.1,
      rotY: 4.55,
      rotZ: -0.1,
      opacity: 1,
      glowOpacity: 0.92,
    },
  },
  {
    // Fade out BEFORE #book reaches the crown
    selector: '#book',
    start: 'top 96%',
    end: 'top 70%',
    state: {
      targetX: 0,
      targetY: -0.22,
      scale: 0.56,
      rotX: 0.1,
      rotY: 5.2,
      rotZ: 0,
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

        // Accelerated implant detach right as user scrolls past Hero
        const heroEl = document.querySelector('#hero');
        if (heroEl) {
          gsap.fromTo(
            toothState,
            { implantOffset: HERO_TOOTH_STATE.implantOffset },
            {
              implantOffset: 2.0,
              ease: 'none',
              immediateRender: false,
              scrollTrigger: {
                trigger: heroEl,
                start: 'top top',
                end: 'bottom 72%',
                scrub: 0.5,
                invalidateOnRefresh: true,
                onLeaveBack: () => {
                  resetToothState();
                },
              },
            },
          );
        }

        let previousState: MotionPoseWithoutImplant = { ...HERO_POSE };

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
              start: waypoint.start,
              end: waypoint.end,
              scrub: 0.9,
              invalidateOnRefresh: true,
            },
          });

          previousState = toState;
        });
      });
    });

    const handleRefresh = () => {
      if (!isCleanedUp) {
        ScrollTrigger.refresh();
      }
    };

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(handleRefresh);
    }

    if (typeof window !== 'undefined') {
      if (document.readyState === 'complete') {
        handleRefresh();
      } else {
        window.addEventListener('load', handleRefresh, { once: true });
      }
    }

    return () => {
      isCleanedUp = true;
      window.removeEventListener('load', handleRefresh);
      ctx.revert();
      mm.revert();
      resetToothState();
    };
  }, []);
}
