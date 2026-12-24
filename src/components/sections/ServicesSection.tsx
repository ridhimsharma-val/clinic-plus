import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import { Activity, ArrowUpRight, Layers, ShieldCheck, Smile, Sparkles, Sun } from 'lucide-react';
import { DENTAL_SERVICES } from '../../data/clinic';
import type { DentalService } from '../../data/clinic';
import { AlternatingSection } from '../layout/AlternatingSection';
import { SectionLabel } from '../ui/SectionLabel';
import { ServiceDetailModal } from '../ui/ServiceDetailModal';

export interface ServicesSectionProps {
  onBookTreatment: (treatmentName: string) => void;
  onDrawerOpenChange?: (isOpen: boolean) => void;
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

export function ServicesSection({
  onBookTreatment,
  onDrawerOpenChange,
}: ServicesSectionProps) {
  const [activeService, setActiveService] = useState<DentalService | null>(null);

  useEffect(() => {
    onDrawerOpenChange?.(activeService !== null);
  }, [activeService, onDrawerOpenChange]);

  return (
    <AlternatingSection
      id="services"
      toothSide="right"
      indexLabel="02 / 06"
      laneTag="TREATMENTS"
    >
      <div className="bg-white/88 lg:bg-white backdrop-blur-[2px] lg:backdrop-blur-none border border-[var(--border-subtle)] shadow-[0_24px_60px_-30px_rgba(91,115,245,0.16)] rounded-[28px] p-7 sm:p-9 lg:p-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <SectionLabel>Signature Treatments</SectionLabel>
            <h2 className="font-display text-[clamp(1.75rem,2.8vw,2.35rem)] font-bold tracking-[-0.03em] leading-[1.1] text-[var(--ink-primary)] mt-4">
              Comprehensive Care, Tailored to You
            </h2>
          </div>

          <span className="font-mono-tech text-[11px] tracking-[0.12em] uppercase text-[var(--ink-muted)] px-3 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[#F8F9FF] tabular-nums shrink-0">
            06 TREATMENTS
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {DENTAL_SERVICES.map((service) => {
            const Icon = SERVICE_ICONS[service.id] ?? Sparkles;

            return (
              <button
                key={service.id}
                type="button"
                onClick={() => setActiveService(service)}
                className="group bg-[#F8F9FF] hover:bg-white border border-[var(--border-subtle)] hover:border-[var(--accent)]/40 hover:-translate-y-[3px] hover:shadow-[0_14px_30px_-14px_rgba(91,115,245,0.22)] rounded-[20px] p-5 text-left transition-all duration-200 flex flex-col justify-between min-h-[172px] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-white border border-[var(--border-subtle)] text-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-white group-hover:border-[var(--accent)] transition-colors duration-200 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="font-mono-tech text-[11px] font-medium text-[var(--accent)] tabular-nums">
                        {service.index}/
                      </span>
                    </div>

                    <ArrowUpRight className="w-4 h-4 text-[var(--ink-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
                  </div>

                  <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em] text-[var(--ink-primary)] mt-3">
                    {service.title}
                  </h3>
                  <p className="text-[13.5px] leading-[1.5] text-[var(--ink-secondary)] mt-1.5 line-clamp-2">
                    {service.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 mt-4 border-t border-[var(--border-subtle)]/70">
                  <span className="font-sans text-[13px] font-semibold tabular-nums text-[var(--ink-primary)]">
                    {formatStartingPrice(service.startingPrice)}
                  </span>
                  <span className="font-sans text-[12px] text-[var(--ink-muted)] tabular-nums">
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
