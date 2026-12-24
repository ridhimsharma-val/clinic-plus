import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, CheckCircle2, Plus } from 'lucide-react';
import { CLINIC_FAQS, familyCarePlan, PREVENTIVE_CARE_PLAN } from '../../data/clinic';
import { AlternatingSection } from '../layout/AlternatingSection';
import { SectionLabel } from '../ui/SectionLabel';

export interface PlansFaqSectionProps {
  onEnquirePlan: (planName: string) => void;
}

type PlanTier = 'individual' | 'family';

export function PlansFaqSection({ onEnquirePlan }: PlansFaqSectionProps) {
  const [planTier, setPlanTier] = useState<PlanTier>('individual');
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const hasMountedPlanRef = useRef(false);
  const planContentRef = useRef<HTMLDivElement | null>(null);

  const activePlan = planTier === 'individual' ? PREVENTIVE_CARE_PLAN : familyCarePlan;

  useEffect(() => {
    if (!hasMountedPlanRef.current) {
      hasMountedPlanRef.current = true;
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !planContentRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        planContentRef.current,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' },
      );
    });

    return () => {
      ctx.revert();
    };
  }, [planTier]);

  return (
    <AlternatingSection
      id="plans-faq"
      toothSide="right"
      indexLabel="06 / 06"
      laneTag="PLANS & FAQ"
    >
      <div className="bg-white/88 lg:bg-white backdrop-blur-[2px] lg:backdrop-blur-none border border-[var(--border-subtle)] shadow-[0_24px_60px_-30px_rgba(91,115,245,0.14)] rounded-[28px] p-7 sm:p-9 lg:p-12 space-y-10">
        {/* Part A — Featured Annual Care Plan with Individual / Family Toggle */}
        <div className="bg-gradient-to-br from-[#EDF1FF] to-[#E2E8FF] border border-[var(--accent)]/15 rounded-[22px] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <SectionLabel className="bg-white/80">Annual Preventive Membership</SectionLabel>

            {/* Sliding Segmented Pill Toggle */}
            <div
              role="group"
              aria-label="Care plan tier"
              className="relative grid grid-cols-2 rounded-full bg-[#DCE3FF] p-1 w-full sm:w-[270px] border border-[var(--accent)]/15"
            >
              <span
                aria-hidden="true"
                className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-white shadow-sm transition-transform duration-250 ease-out ${
                  planTier === 'family' ? 'translate-x-full' : 'translate-x-0'
                }`}
              />
              <button
                type="button"
                aria-pressed={planTier === 'individual'}
                onClick={() => setPlanTier('individual')}
                className={`relative z-10 py-1.5 px-3 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                  planTier === 'individual'
                    ? 'text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Individual
              </button>
              <button
                type="button"
                aria-pressed={planTier === 'family'}
                onClick={() => setPlanTier('family')}
                className={`relative z-10 py-1.5 px-3 text-xs font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                  planTier === 'family'
                    ? 'text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Family (up to 4)
              </button>
            </div>
          </div>

          <div ref={planContentRef}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-4">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[var(--ink-primary)]">
                  {activePlan.name}
                </h2>
              </div>

              <div className="sm:text-right">
                <div className="inline-flex items-baseline gap-1.5">
                  <span className="font-display text-4xl font-bold tabular-nums tracking-[-0.03em] text-[var(--ink-primary)]">
                    {activePlan.price}
                  </span>
                  <span className="text-sm text-[var(--ink-secondary)]">
                    / year{planTier === 'family' ? ' · up to 4' : ''}
                  </span>
                </div>
                <p className="text-xs font-medium text-[var(--accent-hover)] mt-0.5">
                  {activePlan.tagline}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 pt-5 border-t border-[var(--accent)]/15">
              {activePlan.inclusions.map((benefit) => (
                <div
                  key={benefit}
                  className="flex items-start gap-2.5 text-[13.5px] leading-[1.45] text-pretty text-[var(--ink-primary)]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onEnquirePlan(activePlan.name)}
              className="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-full px-6 py-3 text-sm font-medium inline-flex items-center gap-2 transition-colors active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
            >
              <span>Enquire About Plan</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <p className="text-[12.5px] text-[var(--ink-secondary)]">
              Flexible EMI options available for aligners and implants.
            </p>
          </div>
        </div>

        {/* Part B — Collapsible FAQs */}
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] text-[var(--ink-primary)]">
            Common Questions
          </h3>
          <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
            Clear answers about comfort, upfront pricing, sterilisation, and urgent dental visits.
          </p>

          <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] mt-4">
            {CLINIC_FAQS.map((faq, index) => {
              const isOpen = openIndex === index;
              const panelId = `faq-panel-${faq.id}`;
              const triggerId = `faq-trigger-${faq.id}`;

              return (
                <div
                  key={faq.id}
                  className={`transition-colors duration-250 ${
                    isOpen ? 'bg-[var(--bg-ice)]/70 rounded-xl px-3 -mx-3' : ''
                  }`}
                >
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="w-full py-4.5 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-lg"
                  >
                    <span className="font-display text-[15.5px] font-semibold text-left text-[var(--ink-primary)]">
                      {faq.question}
                    </span>

                    <Plus
                      aria-hidden="true"
                      className={`w-4 h-4 text-[var(--accent)] shrink-0 transition-transform duration-250 ${
                        isOpen ? 'rotate-45' : 'rotate-0'
                      }`}
                    />
                  </button>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p
                        className={`text-[14.5px] leading-[1.65] text-[var(--ink-secondary)] pb-5 pr-8 transition-all duration-300 delay-75 ${
                          isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1.5'
                        }`}
                      >
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AlternatingSection>
  );
}

export default PlansFaqSection;
