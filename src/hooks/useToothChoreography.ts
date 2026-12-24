import { useEffect, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  getToothStageTargets,
  HERO_TOOTH_POSE,
  subscribeToothStageTargets,
} from '../three/toothState';
import type { ToothStageTargets, ToothTransformPose } from '../three/toothState';

gsap.registerPlugin(ScrollTrigger);

interface DynamicPose {
  x: () => number;
  y: string;
  scale: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  opacity: number;
  glowOpacity: number;
}

interface ChoreographyWaypoint {
  selector: string;
  start: string;
  end: string;
  pose: DynamicPose;
}

function getLaneX(sectionId: string, cardNudgePx = 0): number {
  const lane = document.querySelector(`#${sectionId} [data-tooth-lane]`);
  if (!lane) {
    return 0;
  }
  const rect = lane.getBoundingClientRect();
  return rect.left + rect.width / 2 - window.innerWidth / 2 + cardNudgePx;
}

const WAYPOINTS: ChoreographyWaypoint[] = [
  {
    selector: '#about',
    start: 'top 90%',
    end: 'top 38%',
    pose: {
      x: () => getLaneX('about', 14),
      y: '0vh',
      scale: 1.0,
      rotateZ: 5,
      rotateY: 10,
      rotateX: 2,
      opacity: 1,
      glowOpacity: 0.92,
    },
  },
  {
    selector: '#services',
    start: 'top 88%',
    end: 'top 36%',
    pose: {
      x: () => getLaneX('services', -14),
      y: '0vh',
      scale: 1.0,
      rotateZ: -5,
      rotateY: -10,
      rotateX: 2,
      opacity: 1,
      glowOpacity: 0.92,
    },
  },
  {
    selector: '#technology',
    start: 'top 88%',
    end: 'top 36%',
    pose: {
      x: () => getLaneX('technology', 14),
      y: '0vh',
      scale: 1.0,
      rotateZ: 5,
      rotateY: 10,
      rotateX: 2,
      opacity: 1,
      glowOpacity: 1.0,
    },
  },
  {
    selector: '#process',
    start: 'top 88%',
    end: 'top 36%',
    pose: {
      x: () => getLaneX('process', -14),
      y: '0vh',
      scale: 1.0,
      rotateZ: -5,
      rotateY: -10,
      rotateX: 2,
      opacity: 1,
      glowOpacity: 0.9,
    },
  },
  {
    // Fade cleanly to 0 BEFORE crown touches the top border of #results
    selector: '#results',
    start: 'top 96%',
    end: 'top 72%',
    pose: {
      x: () => 0,
      y: '0vh',
      scale: 0.72,
      rotateZ: 0,
      rotateY: 0,
      rotateX: 0,
      opacity: 0,
      glowOpacity: 0,
    },
  },
  {
    // Fade back in ONLY AFTER clearing #results bottom border
    selector: '#team',
    start: 'top 34%',
    end: 'top 14%',
    pose: {
      x: () => getLaneX('team', 14),
      y: '0vh',
      scale: 1.0,
      rotateZ: 5,
      rotateY: 10,
      rotateX: 2,
      opacity: 1,
      glowOpacity: 0.92,
    },
  },
  {
    // Fade cleanly to 0 BEFORE crown touches the top edge of #stories dark band
    selector: '#stories',
    start: 'top 96%',
    end: 'top 72%',
    pose: {
      x: () => 0,
      y: '0vh',
      scale: 0.72,
      rotateZ: 0,
      rotateY: 0,
      rotateX: 0,
      opacity: 0,
      glowOpacity: 0,
    },
  },
  {
    // Fade back in ONLY AFTER clearing #stories bottom edge
    selector: '#plans-faq',
    start: 'top 34%',
    end: 'top 14%',
    pose: {
      x: () => getLaneX('plans-faq', -14),
      y: '0vh',
      scale: 1.0,
      rotateZ: -5,
      rotateY: -10,
      rotateX: 2,
      opacity: 1,
      glowOpacity: 0.92,
    },
  },
  {
    // Fade smoothly out before entering #book
    selector: '#book',
    start: 'top 96%',
    end: 'top 72%',
    pose: {
      x: () => 0,
      y: '0vh',
      scale: 0.72,
      rotateZ: 0,
      rotateY: 0,
      rotateX: 0,
      opacity: 0,
      glowOpacity: 0,
    },
  },
];

function applyHeroRestPose(targets: ToothStageTargets): void {
  const { assemblyEl, glowEl, implantEl, shadowEl } = targets;

  gsap.set(assemblyEl, {
    x: HERO_TOOTH_POSE.x,
    y: HERO_TOOTH_POSE.y,
    scale: HERO_TOOTH_POSE.scale,
    rotateX: HERO_TOOTH_POSE.rotateX,
    rotateY: HERO_TOOTH_POSE.rotateY,
    rotateZ: HERO_TOOTH_POSE.rotateZ,
    opacity: HERO_TOOTH_POSE.opacity,
    force3D: true,
  });

  gsap.set(glowEl, {
    x: HERO_TOOTH_POSE.x,
    y: HERO_TOOTH_POSE.y,
    opacity: HERO_TOOTH_POSE.glowOpacity,
    force3D: true,
  });

  gsap.set(implantEl, {
    y: '0vh',
    scale: 1,
    opacity: 1,
    force3D: true,
  });

  gsap.set(shadowEl, {
    opacity: 1,
    force3D: true,
  });
}

function toDynamicHeroPose(pose: Readonly<ToothTransformPose>): DynamicPose {
  return {
    x: () => pose.x,
    y: pose.y,
    scale: pose.scale,
    rotateX: pose.rotateX,
    rotateY: pose.rotateY,
    rotateZ: pose.rotateZ,
    opacity: pose.opacity,
    glowOpacity: pose.glowOpacity,
  };
}

export function useToothChoreography(): void {
  const targets = useSyncExternalStore(
    subscribeToothStageTargets,
    getToothStageTargets,
    () => null,
  );

  useEffect(() => {
    if (!targets) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let isCleanedUp = false;
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add('(min-width: 1024px)', () => {
        applyHeroRestPose(targets);

        const heroEl = document.querySelector('#hero');

        if (prefersReducedMotion) {
          if (heroEl) {
            gsap.fromTo(
              [targets.assemblyEl, targets.glowEl],
              { opacity: 1 },
              {
                opacity: 0,
                ease: 'none',
                immediateRender: false,
                scrollTrigger: {
                  trigger: heroEl,
                  start: 'top top',
                  end: 'bottom 70%',
                  scrub: 0.4,
                  invalidateOnRefresh: true,
                  onLeaveBack: () => applyHeroRestPose(targets),
                },
              },
            );
          }
          return;
        }

        // Fast implant + contact shadow exit leaving #hero
        if (heroEl) {
          gsap.fromTo(
            targets.implantEl,
            { y: '0vh', scale: 1, opacity: 1 },
            {
              y: '10vh',
              scale: 0.86,
              opacity: 0,
              ease: 'none',
              immediateRender: false,
              force3D: true,
              scrollTrigger: {
                trigger: heroEl,
                start: 'top top',
                end: 'bottom 72%',
                scrub: 0.45,
                invalidateOnRefresh: true,
                onLeaveBack: () => applyHeroRestPose(targets),
              },
            },
          );

          gsap.fromTo(
            targets.shadowEl,
            { opacity: 1 },
            {
              opacity: 0,
              ease: 'none',
              immediateRender: false,
              scrollTrigger: {
                trigger: heroEl,
                start: 'top top',
                end: 'bottom 72%',
                scrub: 0.45,
                invalidateOnRefresh: true,
              },
            },
          );
        }

        let prevPose: DynamicPose = toDynamicHeroPose(HERO_TOOTH_POSE);

        WAYPOINTS.forEach((waypoint) => {
          const triggerEl = document.querySelector(waypoint.selector);
          if (!triggerEl) {
            return;
          }

          const fromPose = prevPose;
          const toPose = waypoint.pose;

          gsap.fromTo(
            targets.assemblyEl,
            {
              x: fromPose.x,
              y: fromPose.y,
              scale: fromPose.scale,
              rotateX: fromPose.rotateX,
              rotateY: fromPose.rotateY,
              rotateZ: fromPose.rotateZ,
              opacity: fromPose.opacity,
            },
            {
              x: toPose.x,
              y: toPose.y,
              scale: toPose.scale,
              rotateX: toPose.rotateX,
              rotateY: toPose.rotateY,
              rotateZ: toPose.rotateZ,
              opacity: toPose.opacity,
              ease: 'none',
              immediateRender: false,
              force3D: true,
              scrollTrigger: {
                trigger: triggerEl,
                start: waypoint.start,
                end: waypoint.end,
                scrub: 0.45,
                invalidateOnRefresh: true,
              },
            },
          );

          gsap.fromTo(
            targets.glowEl,
            {
              x: fromPose.x,
              y: fromPose.y,
              opacity: fromPose.glowOpacity,
            },
            {
              x: toPose.x,
              y: toPose.y,
              opacity: toPose.glowOpacity,
              ease: 'none',
              immediateRender: false,
              force3D: true,
              scrollTrigger: {
                trigger: triggerEl,
                start: waypoint.start,
                end: waypoint.end,
                scrub: 0.45,
                invalidateOnRefresh: true,
              },
            },
          );

          prevPose = toPose;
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
    };
  }, [targets]);
}
