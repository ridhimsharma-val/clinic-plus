import { useState } from 'react';
import { ArrowUpRight, Clock } from 'lucide-react';
import { SMILE_CASES } from '../../data/clinic';
import type { SmileCase } from '../../data/clinic';
import { BeforeAfterSlider } from '../ui/BeforeAfterSlider';
import { SectionLabel } from '../ui/SectionLabel';

export interface ResultsSectionProps {
  onBookTreatment: (treatmentName: string) => void;
}

function getTreatmentDisplayName(treatment: SmileCase['treatment']): string {
  return treatment === 'Veneers' ? 'Porcelain Veneers' : treatment;
}

export function ResultsSection({ onBookTreatment }: ResultsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeCase = SMILE_CASES[activeIndex] ?? SMILE_CASES[0];
  const bookingTreatmentName = getTreatmentDisplayName(activeCase.treatment);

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
                  onClick={() => setActiveIndex(idx)}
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
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div>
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
      </div>
    </section>
  );
}

export default ResultsSection;
