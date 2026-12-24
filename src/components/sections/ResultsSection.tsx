import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, ArrowUpRight, Clock, ZoomIn, ZoomOut } from 'lucide-react';
import { DENTAL_SERVICES, SMILE_CASES } from '../../data/clinic';
import type { SmileCase } from '../../data/clinic';
import { BeforeAfterSlider } from '../ui/BeforeAfterSlider';
import { SectionLabel } from '../ui/SectionLabel';

export interface ResultsSectionProps {
  onBookTreatment: (treatmentName: string) => void;
}

interface EstimatorGoal {
  id: string;
  goalLabel: string;
  serviceId: string;
  fallbackTitle: string;
  visits: string;
  timeline: string;
  range: string;
}

const ESTIMATOR_GOALS: readonly EstimatorGoal[] = [
  {
    id: 'brighter-smile',
    goalLabel: 'Brighter Smile',
    serviceId: 'laser-whitening',
    fallbackTitle: 'Laser Whitening',
    visits: '1 visit',
    timeline: 'Same Day',
    range: '₹12,000 – ₹18,000',
  },
  {
    id: 'straighter-teeth',
    goalLabel: 'Straighter Teeth',
    serviceId: 'clear-aligners',
    fallbackTitle: 'Clear Aligners',
    visits: '6–12 visits',
    timeline: '6–14 Months',
    range: '₹85,000 – ₹1,45,000',
  },
  {
    id: 'replace-tooth',
    goalLabel: 'Replace a Tooth',
    serviceId: 'dental-implants',
    fallbackTitle: 'Dental Implants',
    visits: '2–3 visits',
    timeline: '8–12 Weeks',
    range: '₹32,000 – ₹48,000',
  },
] as const;

function getTreatmentDisplayName(treatment: SmileCase['treatment']): string {
  return treatment === 'Veneers' ? 'Porcelain Veneers' : treatment;
}

export function ResultsSection({ onBookTreatment }: ResultsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isInspecting, setIsInspecting] = useState(false);
  const [hintPlayed, setHintPlayed] = useState(false);
  const [estimatorIndex, setEstimatorIndex] = useState(0);

  const hasMountedEstRef = useRef(false);
  const readoutRef = useRef<HTMLDivElement | null>(null);

  const activeCase = SMILE_CASES[activeIndex] ?? SMILE_CASES[0];
  const bookingTreatmentName = getTreatmentDisplayName(activeCase.treatment);

  const activeGoal = ESTIMATOR_GOALS[estimatorIndex] ?? ESTIMATOR_GOALS[0];
  const matchedService = DENTAL_SERVICES.find((svc) => svc.id === activeGoal.serviceId);
  const matchedServiceTitle = matchedService?.title ?? activeGoal.fallbackTitle;

  useEffect(() => {
    if (!hasMountedEstRef.current) {
      hasMountedEstRef.current = true;
      return;
    }

    const readoutEl = readoutRef.current;
    if (!readoutEl) {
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
        readoutEl,
        { opacity: 0, y: 5 },
        { opacity: 1, y: 0, duration: 0.24, ease: 'power2.out' },
      );
    });

    return () => {
      ctx.revert();
    };
  }, [estimatorIndex]);

  return (
    <section
      id="results"
      className="relative z-20 bg-[var(--bg-ice)] border-y border-[var(--border-subtle)] py-20 sm:py-24 lg:py-32 px-6 lg:px-14"
    >
      <div className="max-w-[1280px] mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <SectionLabel>Smile Gallery</SectionLabel>
            <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.8rem)] font-bold tracking-[-0.03em] leading-[1.08] mt-4 text-[var(--ink-primary)]">
              Real Results, Natural Smiles
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5" role="tablist" aria-label="Smile transformation cases">
            {SMILE_CASES.map((smileCase, idx) => {
              const isActive = idx === activeIndex;
              const label = getTreatmentDisplayName(smileCase.treatment);

              return (
                <button
                  key={smileCase.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveIndex(idx);
                    setIsInspecting(false);
                    setHintPlayed(true);
                  }}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[var(--accent)] text-white shadow-sm'
                      : 'bg-white border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--accent)]/40 hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center bg-white rounded-[28px] border border-[var(--border-subtle)] shadow-[0_24px_60px_-30px_rgba(91,115,245,0.12)] p-6 sm:p-8 lg:p-10">
          <div className="lg:col-span-7">
            <BeforeAfterSlider
              key={activeCase.id}
              beforeSrc={activeCase.beforeImageUrl}
              afterSrc={activeCase.afterImageUrl}
              beforeAlt={activeCase.beforeAlt}
              afterAlt={activeCase.afterAlt}
              initialPosition={50}
              inspectEnabled={isInspecting}
              enableAutoHint={!hintPlayed && activeIndex === 0}
              onAutoHintPlayed={() => setHintPlayed(true)}
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--accent)] tabular-nums">
                    {String(activeIndex + 1).padStart(2, '0')} /{' '}
                    {String(SMILE_CASES.length).padStart(2, '0')}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-ice)] border border-[var(--border-subtle)] px-3 py-1 font-mono-tech text-[11px] text-[var(--ink-secondary)] tabular-nums">
                    <Clock className="w-3 h-3 text-[var(--accent)]" />
                    <span>{activeCase.timeline}</span>
                  </span>
                </div>

                <button
                  type="button"
                  aria-pressed={isInspecting}
                  onClick={() => setIsInspecting((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-tech text-[11px] border backdrop-blur-sm transition-colors cursor-pointer ${
                    isInspecting
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--bg-ice)]/90 text-[var(--ink-secondary)] border-[var(--border-subtle)] hover:border-[var(--accent)]/40 hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {isInspecting ? (
                    <ZoomOut className="w-3.5 h-3.5" />
                  ) : (
                    <ZoomIn className="w-3.5 h-3.5 text-[var(--accent)]" />
                  )}
                  <span>1.5× Inspect</span>
                </button>
              </div>

              <h3 className="mt-4 font-display text-2xl sm:text-[26px] font-bold tracking-[-0.025em] leading-[1.2] text-[var(--ink-primary)]">
                {activeCase.title}
              </h3>

              <p className="mt-3 text-[15px] leading-[1.65] text-[var(--ink-secondary)]">
                {activeCase.treatmentNotes}
              </p>
            </div>

            <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-col items-start gap-4">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                Drag slider or use arrow keys to compare
              </p>

              <button
                type="button"
                onClick={() => onBookTreatment(bookingTreatmentName)}
                className="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-full px-6 py-3 text-sm font-medium inline-flex items-center gap-2 transition-colors active:scale-[0.985] cursor-pointer"
              >
                <span>Book {bookingTreatmentName}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 2-Click Treatment & Fee Estimator Strip */}
        <div className="mt-10 bg-white border border-[var(--border-subtle)] rounded-[24px] p-5 sm:p-6 shadow-[0_18px_46px_-28px_rgba(91,115,245,0.14)] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--accent)]">
              QUICK ESTIMATE
            </span>
            <div
              className="mt-2.5 flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Treatment fee estimator goal"
            >
              {ESTIMATOR_GOALS.map((goal, idx) => {
                const isSelected = idx === estimatorIndex;
                return (
                  <button
                    key={goal.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setEstimatorIndex(idx)}
                    className={`px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--accent)] text-white shadow-xs'
                        : 'bg-[var(--bg-ice)] border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--accent)]/40 hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {goal.goalLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            ref={readoutRef}
            className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-7 flex-1 lg:justify-end"
          >
            <div className="tabular-nums">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-display text-base sm:text-lg font-bold text-[var(--ink-primary)]">
                  {matchedServiceTitle}
                </span>
                <span className="font-mono-tech text-[11px] text-[var(--ink-secondary)]">
                  {activeGoal.visits} · {activeGoal.timeline}
                </span>
              </div>
              <p className="mt-0.5 font-display text-sm sm:text-base font-semibold text-[var(--accent-hover)]">
                {activeGoal.range}{' '}
                <span className="font-sans text-[11.5px] font-normal text-[var(--ink-muted)]">
                  ({matchedService?.startingPrice ?? ''})
                </span>
              </p>
              <p className="mt-1 text-[11.5px] text-[var(--ink-muted)]">
                Indicative estimate — exact written quote provided after 3D scan.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onBookTreatment(matchedServiceTitle)}
              className="bg-[var(--bg-ice)] hover:bg-[var(--accent)] text-[var(--ink-primary)] hover:text-white border border-[var(--border-subtle)] hover:border-[var(--accent)] rounded-full px-5 py-2.5 text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors active:scale-[0.985] cursor-pointer"
            >
              <span>Pre-fill Booking</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ResultsSection;
