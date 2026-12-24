import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import { JOURNEY_STEPS } from '../../data/clinic';
import { AlternatingSection } from '../layout/AlternatingSection';
import { SectionLabel } from '../ui/SectionLabel';

gsap.registerPlugin(ScrollTrigger);

export interface ProcessSectionProps {
  onStartBooking: () => void;
}

const STEP_THRESHOLDS = [0.08, 0.36, 0.64, 0.9] as const;

export function ProcessSection({ onStartBooking }: ProcessSectionProps) {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [activeStep, setActiveStep] = useState<number>(prefersReducedMotion ? 3 : -1);
  const [expandedStepIndex, setExpandedStepIndex] = useState<number | null>(0);

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const leadDotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timelineEl = timelineRef.current;
    const trackEl = trackRef.current;
    const railEl = railRef.current;
    const leadDotEl = leadDotRef.current;

    if (!timelineEl || !trackEl || !railEl || !leadDotEl) {
      return;
    }

    if (prefersReducedMotion) {
      gsap.set(railEl, { scaleY: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: timelineEl,
          start: 'top 68%',
          end: 'bottom 58%',
          scrub: 0.4,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            let nextStep = -1;
            if (p >= STEP_THRESHOLDS[3]) nextStep = 3;
            else if (p >= STEP_THRESHOLDS[2]) nextStep = 2;
            else if (p >= STEP_THRESHOLDS[1]) nextStep = 1;
            else if (p >= STEP_THRESHOLDS[0]) nextStep = 0;

            setActiveStep((prev) => (prev === nextStep ? prev : nextStep));
          },
        },
      });

      tl.fromTo(
        railEl,
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', duration: 1 },
        0,
      ).fromTo(
        leadDotEl,
        { y: 0, opacity: 1 },
        {
          y: () => trackEl.offsetHeight,
          ease: 'none',
          duration: 1,
          force3D: true,
        },
        0,
      );
    }, timelineRef);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  const handleToggleNote = (idx: number) => {
    setExpandedStepIndex((prev) => (prev === idx ? null : idx));
    window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 260);
  };

  return (
    <AlternatingSection
      id="process"
      toothSide="right"
      indexLabel="04 / 06"
      laneTag="PATIENT JOURNEY"
    >
      <div className="bg-white/88 lg:bg-white backdrop-blur-[2px] lg:backdrop-blur-none border border-[var(--border-subtle)] shadow-[0_24px_60px_-30px_rgba(14,21,37,0.08)] rounded-[28px] p-7 sm:p-9 lg:p-12">
        <SectionLabel>4-Step Visit Flow</SectionLabel>

        <h2 className="font-display text-[clamp(1.75rem,2.8vw,2.35rem)] font-bold tracking-[-0.03em] leading-[1.1] text-[var(--ink-primary)] mt-4">
          From First Hello to Confident Smile
        </h2>

        <div ref={timelineRef} className="relative mt-9 pl-2">
          {/* Static background rail + scrubbed progress rail + riding lead dot */}
          <div
            ref={trackRef}
            aria-hidden="true"
            className="absolute left-[25px] top-5 bottom-5 w-px bg-[var(--border-subtle)]"
          >
            <div
              ref={railRef}
              className="absolute inset-0 bg-[var(--accent)] origin-top will-change-transform"
            />
            {!prefersReducedMotion && (
              <div
                ref={leadDotRef}
                className="absolute -left-[5.5px] -top-[6px] w-3 h-3 rounded-full bg-[var(--accent)] shadow-[0_0_0_5px_rgba(91,115,245,0.18)] will-change-transform"
              />
            )}
          </div>

          <div className="space-y-4">
            {JOURNEY_STEPS.map((item, idx) => {
              const milestoneState = prefersReducedMotion
                ? 'completed'
                : activeStep === -1
                  ? 'upcoming'
                  : idx < activeStep
                    ? 'completed'
                    : idx === activeStep
                      ? 'active'
                      : 'upcoming';

              const isExpanded = expandedStepIndex === idx;

              const badgeClasses =
                milestoneState === 'active'
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)] ring-4 ring-[var(--accent)]/15'
                  : milestoneState === 'completed'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-hover)] border-[var(--accent)]/30'
                    : 'bg-[#F1F4FA] text-[var(--ink-muted)] border-[var(--border-subtle)]';

              const cardClasses =
                milestoneState === 'active'
                  ? 'bg-white border-[var(--accent)]/40 shadow-[0_14px_34px_-18px_rgba(91,115,245,0.28)] opacity-100 translate-x-0'
                  : milestoneState === 'completed'
                    ? 'bg-[#F8F9FF] border-[var(--border-subtle)] opacity-95'
                    : 'bg-[#F8F9FF] border-[var(--border-subtle)] opacity-50';

              return (
                <div key={item.id} className="relative flex items-start gap-4">
                  <span
                    className={`relative z-10 w-9 h-9 rounded-full border font-mono-tech text-xs font-medium tabular-nums flex items-center justify-center shrink-0 mt-1 transition-all duration-300 ${badgeClasses}`}
                  >
                    {milestoneState === 'completed' && !prefersReducedMotion ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      item.step
                    )}
                  </span>

                  <div
                    className={`flex-1 rounded-2xl border transition-all duration-300 ${cardClasses}`}
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => handleToggleNote(idx)}
                      className="w-full px-5 py-4 text-left flex flex-wrap items-center justify-between gap-3 cursor-pointer rounded-2xl"
                    >
                      <div className="min-w-[200px] flex-1">
                        <h3 className="font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="inline-flex items-center rounded-full bg-white border border-[var(--border-subtle)] px-3 py-1 font-mono-tech text-[11px] text-[var(--ink-muted)] tabular-nums">
                          {item.duration}
                        </span>
                        <ChevronDown
                          aria-hidden="true"
                          className={`w-4 h-4 text-[var(--ink-muted)] transition-transform duration-250 ${
                            isExpanded ? 'rotate-180 text-[var(--accent)]' : 'rotate-0'
                          }`}
                        />
                      </div>
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
                        isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-5 pb-4 pt-2 border-t border-[var(--border-subtle)]/70 flex items-start gap-2 text-xs text-[var(--ink-secondary)]">
                          <span className="font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[var(--accent-hover)] shrink-0 mt-0.5">
                            What to expect:
                          </span>
                          <span>{item.expectNote}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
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
