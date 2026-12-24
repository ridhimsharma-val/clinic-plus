import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface GlideTrackProps {
  sectionIds: readonly string[];
}

interface Point {
  x: number;
  y: number;
}

function buildCubicBezierChain(points: Point[]): string {
  if (points.length < 2) {
    return '';
  }

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const dy = p1.y - p0.y;
    const cp1y = p0.y + dy * 0.46;
    const cp2y = p1.y - dy * 0.46;
    path += ` C ${p0.x.toFixed(1)} ${cp1y.toFixed(1)}, ${p1.x.toFixed(1)} ${cp2y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }

  return path;
}

export function GlideTrack({ sectionIds }: GlideTrackProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const leadPathRef = useRef<SVGPathElement | null>(null);
  const [pathD, setPathD] = useState('');

  const measurePath = useCallback(() => {
    const svgEl = svgRef.current;
    if (!svgEl || typeof window === 'undefined' || window.innerWidth < 1024) {
      setPathD('');
      return;
    }

    const svgRect = svgEl.getBoundingClientRect();
    const points: Point[] = [];

    for (const id of sectionIds) {
      const laneEl = document.querySelector(`#${id} [data-tooth-lane]`);
      if (!laneEl) {
        continue;
      }
      const laneRect = laneEl.getBoundingClientRect();
      points.push({
        x: laneRect.left + laneRect.width / 2 - svgRect.left,
        y: laneRect.top + laneRect.height / 2 - svgRect.top,
      });
    }

    setPathD(buildCubicBezierChain(points));
  }, [sectionIds]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(measurePath);

    let observer: ResizeObserver | null = null;
    const wrapperEl = svgRef.current?.parentElement;

    if (typeof ResizeObserver !== 'undefined' && wrapperEl) {
      observer = new ResizeObserver(() => {
        window.requestAnimationFrame(measurePath);
      });
      observer.observe(wrapperEl);
    }

    const handleResize = () => {
      window.requestAnimationFrame(measurePath);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        window.requestAnimationFrame(measurePath);
      });
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [measurePath]);

  useEffect(() => {
    const svgEl = svgRef.current;
    const leadEl = leadPathRef.current;
    const wrapperEl = svgEl?.parentElement;

    if (!svgEl || !leadEl || !wrapperEl || !pathD) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const length = leadEl.getTotalLength();
    if (!Number.isFinite(length) || length <= 0) {
      return;
    }

    if (prefersReducedMotion) {
      gsap.set(leadEl, { strokeDasharray: `${length}`, strokeDashoffset: 0 });
      return;
    }

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(min-width: 1024px)', () => {
        gsap.set(leadEl, { strokeDasharray: `${length}`, strokeDashoffset: length });

        gsap.to(leadEl, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapperEl,
            start: 'top 55%',
            end: 'bottom 55%',
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });
      });
    });

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [pathD]);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="pointer-events-none hidden lg:block absolute inset-0 z-0 w-full h-full overflow-visible"
    >
      {pathD && (
        <>
          <path
            d={pathD}
            stroke="rgba(91,115,245,0.16)"
            strokeWidth="1.5"
            strokeDasharray="5 9"
            fill="none"
          />
          <path
            ref={leadPathRef}
            d={pathD}
            stroke="rgba(91,115,245,0.28)"
            strokeWidth="1.75"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
    </svg>
  );
}

export default GlideTrack;
