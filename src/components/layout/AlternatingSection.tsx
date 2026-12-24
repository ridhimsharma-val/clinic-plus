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
        ? 'inset(0% 18% 0% 0% round 28px)'
        : 'inset(0% 0% 0% 18% round 28px)';
    const fromX = toothSide === 'left' ? -16 : 16;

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
          duration: 0.55,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionEl,
            start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
        },
      );

      // Gentle inside-card stagger (up to 5 top-level groups, play once so fast scroll never dims copy)
      const taggedTargets = panelEl.querySelectorAll<HTMLElement>('[data-stagger]');
      const cardChildren =
        taggedTargets.length > 0
          ? Array.from(taggedTargets).slice(0, 5)
          : Array.from(panelEl.querySelectorAll<HTMLElement>(':scope > * > *')).slice(0, 5);

      if (cardChildren.length > 0) {
        gsap.fromTo(
          cardChildren,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.055,
            delay: 0.1,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: sectionEl,
              start: 'top 82%',
              toggleActions: 'play none none none',
            },
          },
        );
      }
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
      className={`relative min-h-[68vh] lg:min-h-[76vh] py-12 lg:py-16 flex items-center px-6 lg:px-10 max-w-[1440px] mx-auto w-full ${className}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-center w-full">
        {/* Tooth Lane (exact DOM target for dynamic lane centering; bottom-center mono label) */}
        <div
          data-tooth-lane
          className={`lg:col-span-4 self-stretch flex flex-col ${laneOrderClass}`}
        >
          <div className="hidden lg:flex flex-1 flex-col justify-end items-center text-center self-end w-full mt-auto pb-2 relative z-20">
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
