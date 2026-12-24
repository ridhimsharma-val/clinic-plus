import { useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Cpu, ScanLine, ShieldCheck, Syringe } from 'lucide-react';
import { AlternatingSection } from '../layout/AlternatingSection';

const TECH_PHOTO_URL =
  'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80';

const TECH_CARDS = [
  {
    id: 'scan',
    icon: ScanLine,
    title: '3D Intraoral Scan',
    description: 'Zero putty trays—optical scanning maps your teeth in crisp 3D within minutes.',
  },
  {
    id: 'anaesthesia',
    icon: Syringe,
    title: 'Guided Anaesthesia',
    description: 'Warm, microprocessor-metered comfort tailored for needle-anxious patients.',
  },
  {
    id: 'sterilisation',
    icon: ShieldCheck,
    title: 'Class-B Sterilisation',
    description: 'Seven-step hospital-grade vacuum autoclave packs unsealed chairside.',
  },
] as const;

export function TechnologySection() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <AlternatingSection
      id="technology"
      toothSide="left"
      indexLabel="03 / 06"
      laneTag="TECHNOLOGY"
    >
      <div className="bg-gradient-to-br from-[#F5F7FF] to-[#ECEFFE] border border-[var(--border-subtle)] rounded-[28px] p-8 lg:p-12">
        <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]">
          Precision in every <span className="text-[var(--accent)]">step.</span>
        </h2>
        <p className="mt-2.5 text-[15px] leading-[1.6] text-[var(--ink-secondary)] max-w-xl">
          Digital diagnostics and computer-guided milling replace guesswork, messy moulds, and
          unnecessary waiting.
        </p>

        {/* Featured Bento Card */}
        <div className="mt-8 bg-white rounded-[22px] border border-[var(--border-subtle)] p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--accent)]">
              FEATURED WORKFLOW
            </span>
            <h3 className="mt-2 font-display text-xl lg:text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
              5-Axis CAD/CAM Milling
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
              Custom ceramic crowns and inlays are sculpted directly from your digital scan out of
              monolithic porcelain blocks—achieving micron-tight margins in one streamlined visit.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {['±25 µm Fit', 'Digital Impressions', 'Single-Day Ready'].map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center rounded-full bg-[#F5F7FF] border border-[var(--border-subtle)] px-3 py-1 font-mono-tech text-[11px] text-[var(--ink-primary)] tabular-nums"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>

          <div className="md:col-span-5">
            {imgFailed ? (
              <div className="rounded-[18px] aspect-[4/3] w-full bg-[#F5F7FF] border border-[var(--border-subtle)] flex flex-col items-center justify-center p-5 text-center">
                <div className="w-10 h-10 rounded-xl bg-white text-[var(--accent)] flex items-center justify-center shadow-xs">
                  <Cpu className="w-5 h-5" />
                </div>
                <p className="mt-2.5 font-display text-xs font-semibold text-[var(--ink-primary)]">
                  5-Axis Ceramic Lab
                </p>
                <p className="mt-0.5 font-mono-tech text-[10px] text-[var(--ink-muted)] tabular-nums">
                  ±25 µm MILLING TOLERANCE
                </p>
              </div>
            ) : (
              <img
                src={TECH_PHOTO_URL}
                alt="Digital dental CAD/CAM ceramic precision studio"
                onError={() => setImgFailed(true)}
                onLoad={() => ScrollTrigger.refresh()}
                className="rounded-[18px] aspect-[4/3] w-full object-cover border border-[var(--border-subtle)] bg-[#F5F7FF]"
              />
            )}
          </div>
        </div>

        {/* Bottom 3 Compact Tech Sub-Cards */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {TECH_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className="bg-white rounded-[20px] border border-[var(--border-subtle)] p-5"
              >
                <div className="w-9 h-9 rounded-xl bg-[#F5F7FF] text-[var(--accent)] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="mt-3.5 font-display text-base font-semibold text-[var(--ink-primary)]">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </AlternatingSection>
  );
}

export default TechnologySection;
