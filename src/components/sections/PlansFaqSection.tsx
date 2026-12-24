import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Plus } from 'lucide-react';
import { CLINIC_FAQS, PREVENTIVE_CARE_PLAN } from '../../data/clinic';
import { AlternatingSection } from '../layout/AlternatingSection';
import { SectionLabel } from '../ui/SectionLabel';

export interface PlansFaqSectionProps {
  onEnquirePlan: (planName: string) => void;
}

export function PlansFaqSection({ onEnquirePlan }: PlansFaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <AlternatingSection
      id="plans-faq"
      toothSide="right"
      indexLabel="06 / 06"
      laneTag="PLANS & FAQ"
    >
      <div className="bg-white border border-[var(--border-subtle)] shadow-[0_24px_60px_-30px_rgba(91,115,245,0.14)] rounded-[28px] p-7 sm:p-9 lg:p-12 space-y-10">
        {/* Part A — Featured Annual Care Plan */}
        <div className="bg-gradient-to-br from-[#EDF1FF] to-[#E2E8FF] border border-[var(--accent)]/15 rounded-[22px] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <SectionLabel className="bg-white/80">Annual Preventive Membership</SectionLabel>
              <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[var(--ink-primary)] mt-3">
                Alba Smile Care Plan
              </h2>
            </div>

            <div className="sm:text-right">
              <div className="inline-flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-bold tabular-nums tracking-[-0.03em] text-[var(--ink-primary)]">
                  {PREVENTIVE_CARE_PLAN.price}
                </span>
                <span className="text-sm text-[var(--ink-secondary)]">/ year</span>
              </div>
              <p className="text-xs font-medium text-[var(--accent-hover)] mt-0.5">
                20% off restorative care
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 pt-5 border-t border-[var(--accent)]/15">
            {PREVENTIVE_CARE_PLAN.inclusions.map((benefit) => (
              <div
                key={benefit}
                className="flex items-start gap-2.5 text-[13.5px] leading-[1.45] text-pretty text-[var(--ink-primary)]"
              >
                <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                <span>{benefit}</span>
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs text-[var(--ink-secondary)] tabular-nums">
            {PREVENTIVE_CARE_PLAN.familyAddOn.label}:{' '}
            <strong className="font-semibold text-[var(--ink-primary)]">
              {PREVENTIVE_CARE_PLAN.familyAddOn.price}
            </strong>{' '}
            — {PREVENTIVE_CARE_PLAN.familyAddOn.detail}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onEnquirePlan('Alba Smile Care Plan')}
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
                <div key={faq.id}>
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
                      <p className="text-[14.5px] leading-[1.65] text-[var(--ink-secondary)] pb-5 pr-8">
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
