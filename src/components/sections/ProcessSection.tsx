import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { useLenis } from '../../hooks/useLenisGsap';
import { AlternatingSection } from '../layout/AlternatingSection';

gsap.registerPlugin(ScrollTrigger);

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Book Your Visit',
    description: 'Online or call in under a minute',
    duration: '~2 min',
  },
  {
    step: '02',
    title: '3D Scan & Consultation',
    description: 'Clear digital walkthrough of your teeth',
    duration: '~30 min',
  },
  {
    step: '03',
    title: 'Personalised Plan',
    description: 'Exact timeline and upfront ₹ fee breakdown',
    duration: 'Same Day',
  },
  {
    step: '04',
    title: 'Gentle Treatment & Care',
    description: 'Comfort checks and 6-month recall support',
    duration: 'Ongoing',
  },
] as const;

export function ProcessSection() {
  const { scrollTo } = useLenis();
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timelineEl = timelineRef.current;
    const lineEl = lineRef.current;
    if (!timelineEl || !lineEl) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineEl,
        { scaleY: 0 },
        {
          scaleY: 1,
          duration: 0.95,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: timelineEl,
            start: 'top 80%',
            once: true,
          },
        },
      );
    }, timelineRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <AlternatingSection
      id="process"
      toothSide="right"
      indexLabel="04 / 06"
      laneTag="PATIENT JOURNEY"
    >
      <div className="bg-white border border-[var(--border-subtle)] rounded-[28px] p-8 lg:p-12">
        <span className="bg-[var(--accent-soft)] text-[var(--accent-hover)] text-xs font-medium px-3.5 py-1.5 rounded-full inline-flex w-fit">
          4-Step Visit Flow
        </span>

        <h2 className="mt-5 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]">
          From First Hello to Confident Smile
        </h2>

        <div ref={timelineRef} className="relative mt-8 pl-12 space-y-6">
          {/* Vertical track behind step badges */}
          <div
            aria-hidden="true"
            className="absolute left-[18px] top-4 bottom-4 w-px bg-[var(--border-subtle)]"
          />
          <div
            ref={lineRef}
            aria-hidden="true"
            className="absolute left-[18px] top-4 bottom-4 w-px bg-[var(--accent)] origin-top"
          />

          {PROCESS_STEPS.map((item) => (
            <div
              key={item.step}
              className="relative rounded-2xl border border-[var(--border-subtle)] bg-[#F8F9FF] px-5 py-4 flex flex-wrap items-center justify-between gap-4"
            >
              <span className="absolute -left-12 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-[var(--accent)]/40 text-[var(--accent)] font-mono-tech text-xs font-semibold flex items-center justify-center tabular-nums shadow-xs">
                {item.step}
              </span>

              <div>
                <h3 className="font-display text-base lg:text-lg font-semibold text-[var(--ink-primary)]">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">{item.description}</p>
              </div>

              <span className="inline-flex items-center rounded-full bg-white border border-[var(--border-subtle)] px-3 py-1 font-mono-tech text-[11px] text-[var(--ink-muted)] tabular-nums shrink-0">
                {item.duration}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => scrollTo('#book')}
            className="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium px-6 py-3 rounded-full inline-flex items-center gap-1.5 transition-colors active:scale-[0.985] cursor-pointer"
          >
            <span>Start Step 01 — Book Consultation</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </AlternatingSection>
  );
}

export default ProcessSection;
