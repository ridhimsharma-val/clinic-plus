import { useState } from 'react';
import type { ComponentType } from 'react';
import { Activity, ArrowUpRight, Layers, ShieldCheck, Smile, Sparkles, Sun } from 'lucide-react';
import { DENTAL_SERVICES } from '../../data/clinic';
import type { DentalService } from '../../data/clinic';
import { AlternatingSection } from '../layout/AlternatingSection';
import { ServiceDetailModal } from '../ui/ServiceDetailModal';

export interface ServicesSectionProps {
  onBookTreatment: (name: string) => void;
}

const SERVICE_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  'preventive-cleaning': Sparkles,
  'root-canal-therapy': Activity,
  'dental-implants': ShieldCheck,
  'laser-whitening': Sun,
  'clear-aligners': Smile,
  'porcelain-veneers': Layers,
};

function formatStartingPrice(raw: string): string {
  return raw.replace(/^from\s+/i, 'From ');
}

export function ServicesSection({ onBookTreatment }: ServicesSectionProps) {
  const [activeService, setActiveService] = useState<DentalService | null>(null);

  return (
    <AlternatingSection
      id="services"
      toothSide="right"
      indexLabel="02 / 06"
      laneTag="TREATMENTS"
    >
      <div className="bg-white border border-[var(--border-subtle)] shadow-[0_24px_60px_-30px_rgba(91,115,245,0.16)] rounded-[28px] p-8 lg:p-12">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]">
              Comprehensive Care, Tailored to You
            </h2>
            <p className="mt-2.5 text-[15px] leading-[1.6] text-[var(--ink-secondary)] max-w-xl">
              Select any treatment to review step-by-step clinical protocols, comfort measures, and
              upfront fee guidance.
            </p>
          </div>

          <span className="inline-flex items-center rounded-full bg-[#F5F7FF] border border-[var(--border-subtle)] px-3.5 py-1.5 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--accent-hover)] tabular-nums shrink-0">
            06 TREATMENTS
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {DENTAL_SERVICES.map((service) => {
            const Icon = SERVICE_ICONS[service.id] ?? Sparkles;

            return (
              <button
                key={service.id}
                type="button"
                onClick={() => setActiveService(service)}
                className="group bg-[#F8F9FF] border border-[var(--border-subtle)] rounded-[20px] p-5 text-left transition-all duration-200 hover:border-[var(--accent)]/40 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-white border border-[var(--border-subtle)] text-[var(--accent)] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="font-mono-tech text-[11px] tracking-[0.1em] text-[var(--accent)] tabular-nums">
                        {service.index}/
                      </span>
                    </div>

                    <ArrowUpRight className="w-4 h-4 text-[var(--ink-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
                  </div>

                  <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                    {service.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)] line-clamp-2">
                    {service.summary}
                  </p>
                </div>

                <div className="mt-4 pt-3.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--ink-primary)] tabular-nums">
                    {formatStartingPrice(service.startingPrice)}
                  </span>
                  <span className="font-mono-tech text-[11px] text-[var(--ink-muted)] tabular-nums">
                    {service.duration}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <ServiceDetailModal
        service={activeService}
        onClose={() => setActiveService(null)}
        onBookTreatment={onBookTreatment}
      />
    </AlternatingSection>
  );
}

export default ServicesSection;
