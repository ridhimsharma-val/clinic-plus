import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { JOURNEY_STEPS } from '../../data/clinic';
import { AlternatingSection } from '../layout/AlternatingSection';
import { SectionLabel } from '../ui/SectionLabel';

gsap.registerPlugin(ScrollTrigger);

export interface ProcessSectionProps {
  onStartBooking: () => void;
}

export function ProcessSection({ onStartBooking }: ProcessSectionProps) {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timelineEl = timelineRef.current;
    const railEl = railRef.current;
    if (!timelineEl || !railEl) {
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
        railEl,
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
      <div className="bg-white border border-[var(--border-subtle)] shadow-[0_24px_60px_-30px_rgba(14,21,37,0.08)] rounded-[28px] p-7 sm:p-9 lg:p-12">
        <SectionLabel>4-Step Visit Flow</SectionLabel>

        <h2 className="font-display text-[clamp(1.75rem,2.8vw,2.35rem)] font-bold tracking-[-0.03em] leading-[1.1] text-[var(--ink-primary)] mt-4">
          From First Hello to Confident Smile
        </h2>

        <div ref={timelineRef} className="relative mt-9 pl-2">
          {/* Static background rail + GSAP-animated periwinkle progress rail */}
          <div
            aria-hidden="true"
            className="absolute left-[25px] top-5 bottom-5 w-px bg-[var(--border-subtle)]"
          />
          <div
            ref={railRef}
            aria-hidden="true"
            className="absolute left-[25px] top-5 bottom-5 w-px bg-[var(--accent)] origin-top"
          />

          <div className="space-y-4">
            {JOURNEY_STEPS.map((item) => (
              <div key={item.id} className="relative flex items-start gap-4">
                <span className="relative z-10 w-9 h-9 rounded-full bg-[var(--bg-ice)] border border-[var(--accent)]/30 text-[var(--accent-hover)] font-mono-tech text-xs font-medium tabular-nums flex items-center justify-center shrink-0 mt-1">
                  {item.step}
                </span>

                <div className="flex-1 rounded-2xl border border-[var(--border-subtle)] bg-[#F8F9FF] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-[200px] flex-1">
                    <h3 className="font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {item.description}
                    </p>
                  </div>

                  <span className="inline-flex items-center rounded-full bg-white border border-[var(--border-subtle)] px-3 py-1 font-mono-tech text-[11px] text-[var(--ink-muted)] tabular-nums shrink-0">
                    {item.duration}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-7 mt-8 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[var(--ink-secondary)]">
            Zero surprise charges — every visit starts with a clear written plan.
          </p>

          <button
            type="button"
            onClick={onStartBooking}
            className="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-full px-6 py-3 text-sm font-medium inline-flex items-center gap-2 transition-colors active:scale-[0.985] cursor-pointer"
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
