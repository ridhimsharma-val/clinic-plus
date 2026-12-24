import { useState } from 'react';
import type { ComponentType } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Cpu, ScanLine, ShieldCheck, Syringe } from 'lucide-react';
import { TECHNOLOGY_HIGHLIGHTS } from '../../data/clinic';
import { AlternatingSection } from '../layout/AlternatingSection';
import { SectionLabel } from '../ui/SectionLabel';

const TECH_PHOTO_URL =
  'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80';

const TECH_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  'intraoral-scanning': ScanLine,
  'painless-anaesthesia': Syringe,
  'class-b-sterilisation': ShieldCheck,
};

export function TechnologySection() {
  const [imgFailed, setImgFailed] = useState(false);

  const featuredTech =
    TECHNOLOGY_HIGHLIGHTS.find((item) => item.id === 'cad-cam-milling') ??
    TECHNOLOGY_HIGHLIGHTS[1];
  const secondaryTechs = TECHNOLOGY_HIGHLIGHTS.filter((item) => item.id !== featuredTech.id);

  return (
    <AlternatingSection
      id="technology"
      toothSide="left"
      indexLabel="03 / 06"
      laneTag="TECHNOLOGY"
    >
      <div className="bg-gradient-to-br from-[#F5F7FF] to-[#ECEFFE] border border-[var(--border-subtle)] rounded-[28px] p-7 sm:p-9 lg:p-12">
        <SectionLabel>Modern Equipment</SectionLabel>

        <h2 className="font-display text-[clamp(1.8rem,3vw,2.5rem)] font-bold tracking-[-0.03em] leading-[1.1] text-[var(--ink-primary)] mt-4">
          Precision in every <span className="text-[var(--accent)]">step.</span>
        </h2>

        <p className="text-[15px] text-[var(--ink-secondary)] mt-2.5 max-w-[52ch]">
          Digital diagnostics and computer-guided milling replace guesswork, messy moulds, and
          unnecessary repeat visits.
        </p>

        {/* Top Featured Bento Card */}
        <div className="mt-7 bg-white rounded-[22px] border border-[var(--border-subtle)] p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--accent)] tabular-nums">
              {featuredTech.index}/ · {featuredTech.specLabel}
            </span>
            <h3 className="mt-2 font-display text-xl lg:text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
              {featuredTech.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {featuredTech.summary}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {['±25 µm Fit', 'Zero Putty', 'Single-Day Ready'].map((chip) => (
                <span
                  key={chip}
                  className="font-mono-tech text-[11px] bg-[var(--bg-ice)] text-[var(--ink-primary)] border border-[var(--border-subtle)] px-3 py-1.5 rounded-full tabular-nums"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>

          <div className="md:col-span-5">
            {imgFailed ? (
              <div className="rounded-[18px] aspect-[4/3] w-full bg-gradient-to-br from-[#F5F7FF] to-[#E4E9FF] border border-[var(--border-subtle)] flex flex-col items-center justify-center p-5 text-center">
                <div className="w-10 h-10 rounded-xl bg-white text-[var(--accent)] flex items-center justify-center shadow-xs">
                  <Cpu className="w-5 h-5" />
                </div>
                <p className="mt-2.5 font-display text-xs font-semibold text-[var(--ink-primary)]">
                  5-Axis Ceramic Precision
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
                className="rounded-[18px] aspect-[4/3] w-full object-cover border border-[var(--border-subtle)] bg-[var(--bg-ice)]"
              />
            )}
          </div>
        </div>

        {/* Bottom 3 Compact White Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
          {secondaryTechs.map((tech) => {
            const Icon = TECH_ICONS[tech.id] ?? ScanLine;
            return (
              <div
                key={tech.id}
                className="bg-white border border-[var(--border-subtle)] rounded-[20px] p-5"
              >
                <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="font-display text-[15px] font-semibold text-[var(--ink-primary)] mt-4">
                  {tech.title}
                </h3>
                <p className="text-[13px] leading-[1.55] text-[var(--ink-secondary)] mt-1.5 line-clamp-2">
                  {tech.patientBenefit}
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
