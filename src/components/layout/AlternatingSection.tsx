import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface AlternatingSectionProps {
  id: string;
  toothSide: 'left' | 'right';
  indexLabel: string;
  laneTag: string;
  className?: string;
  children: ReactNode;
}

export function AlternatingSection({
  id,
  toothSide,
  indexLabel,
  laneTag,
  className = '',
  children,
}: AlternatingSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const panelEl = panelRef.current;
    if (!sectionEl || !panelEl) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return;
    }

    const fromClip =
      toothSide === 'left'
        ? 'inset(0% 100% 0% 0% round 28px)'
        : 'inset(0% 0% 0% 100% round 28px)';
    const fromX = toothSide === 'left' ? -24 : 24;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        panelEl,
        {
          clipPath: fromClip,
          x: fromX,
          opacity: 0,
        },
        {
          clipPath: 'inset(0% 0% 0% 0% round 28px)',
          x: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionEl,
            start: 'top 76%',
            toggleActions: 'play none none reverse',
          },
        },
      );
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [toothSide]);

  const laneOrderClass = toothSide === 'left' ? 'lg:order-1' : 'lg:order-2';
  const panelOrderClass = toothSide === 'left' ? 'lg:order-2' : 'lg:order-1';

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`relative min-h-[86vh] py-20 lg:py-28 flex items-center px-6 lg:px-14 max-w-[1440px] mx-auto w-full ${className}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full">
        {/* Tooth Lane (open air on desktop with bottom-anchored mono label; compact divider pill on mobile) */}
        <div className={`lg:col-span-4 self-stretch flex flex-col ${laneOrderClass}`}>
          <div className="hidden lg:flex flex-col flex-1 justify-end self-end w-full mt-auto pt-80 lg:pt-[28rem] relative z-20">
            <p className="font-mono-tech text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)] tabular-nums">
              {indexLabel} · {laneTag}
            </p>
          </div>

          <div className="lg:hidden flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-ice)] border border-[var(--border-subtle)] px-3.5 py-1.5 font-mono-tech text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)] tabular-nums">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <path
                  d="M7.5 3.5C5.1 3.5 3.5 5.4 3.5 8.1c0 2.1.8 4 1.6 6 .7 1.7 1.3 3.5 1.6 5.5.2 1.1.9 1.9 1.8 1.9.8 0 1.4-.7 1.7-1.9.3-1.3.9-3.1 1.8-3.1s1.5 1.8 1.8 3.1c.3 1.2.9 1.9 1.7 1.9.9 0 1.6-.8 1.8-1.9.3-2 .9-3.8 1.6-5.5.8-2 1.6-3.9 1.6-6 0-2.7-1.6-4.6-4-4.6-1.4 0-2.5.5-3.4 1.2-.7.5-1.5.5-2.2 0-.9-.7-2-1.2-3.4-1.2Z"
                  stroke="#5B73F5"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>
                {indexLabel} · {laneTag}
              </span>
            </span>
          </div>
        </div>

        {/* Expanding Content Panel (z-20 directly on clipped element so tooth glides behind) */}
        <div className={`lg:col-span-8 ${panelOrderClass}`}>
          <div
            ref={panelRef}
            data-tooth-side={toothSide}
            className="expanding-panel relative z-20"
          >
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

export default AlternatingSection;
