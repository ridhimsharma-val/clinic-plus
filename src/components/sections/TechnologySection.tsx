import { useEffect, useRef, useState } from 'react';
import type { ComponentType } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Cpu, ScanLine, ShieldCheck, Syringe } from 'lucide-react';
import { TECHNOLOGY_HIGHLIGHTS } from '../../data/clinic';
import { AlternatingSection } from '../layout/AlternatingSection';
import { SectionLabel } from '../ui/SectionLabel';

const TECH_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  'cad-cam-milling': Cpu,
  'intraoral-scanning': ScanLine,
  'painless-anaesthesia': Syringe,
  'class-b-sterilisation': ShieldCheck,
};

export function TechnologySection() {
  const [activeTechIndex, setActiveTechIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const hasMountedRef = useRef(false);
  const stageCopyRef = useRef<HTMLDivElement | null>(null);
  const stageImgRef = useRef<HTMLDivElement | null>(null);

  const activeTech = TECHNOLOGY_HIGHLIGHTS[activeTechIndex] ?? TECHNOLOGY_HIGHLIGHTS[0];
  const ActiveIcon = TECH_ICONS[activeTech.id] ?? Cpu;
  const isImageMissingOrFailed = !activeTech.image || Boolean(failedImages[activeTech.id]);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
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
      if (stageCopyRef.current) {
        gsap.fromTo(
          stageCopyRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' },
        );
      }
      if (stageImgRef.current) {
        gsap.fromTo(
          stageImgRef.current,
          { scale: 1.04 },
          { scale: 1, duration: 0.45, ease: 'power2.out' },
        );
      }
    });

    return () => {
      ctx.revert();
    };
  }, [activeTechIndex]);

  return (
    <AlternatingSection
      id="technology"
      toothSide="left"
      indexLabel="03 / 06"
      laneTag="TECHNOLOGY"
    >
      <div className="bg-gradient-to-br from-[#F5F7FF]/88 to-[#ECEFFE]/88 lg:from-[#F5F7FF] lg:to-[#ECEFFE] backdrop-blur-[2px] lg:backdrop-blur-none border border-[var(--border-subtle)] rounded-[28px] p-7 sm:p-9 lg:p-12">
        <SectionLabel>Modern Equipment</SectionLabel>

        <h2 className="font-display text-[clamp(1.8rem,3vw,2.5rem)] font-bold tracking-[-0.03em] leading-[1.1] text-[var(--ink-primary)] mt-4">
          Precision in every <span className="text-[var(--accent)]">step.</span>
        </h2>

        <p className="text-[15px] text-[var(--ink-secondary)] mt-2.5 max-w-[52ch]">
          Select any system below to explore how digital precision replaces guesswork, messy moulds,
          and discomfort.
        </p>

        {/* Top Featured Stage Card */}
        <div className="mt-7 bg-white rounded-[22px] border border-[var(--border-subtle)] p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div ref={stageCopyRef} className="md:col-span-7">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--accent)] tabular-nums">
              {activeTech.index}/ · {activeTech.specLabel}
            </span>
            <h3 className="mt-2 font-display text-xl lg:text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
              {activeTech.title}
            </h3>
            <p className="mt-1 text-xs font-medium text-[var(--accent-hover)]">
              {activeTech.tagline}
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {activeTech.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {activeTech.specChips.map((chip) => (
                <span
                  key={chip}
                  className="font-mono-tech text-[11px] bg-[var(--bg-ice)] text-[var(--ink-primary)] border border-[var(--border-subtle)] px-3 py-1.5 rounded-full tabular-nums"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>

          <div className="md:col-span-5 overflow-hidden rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-ice)]">
            <div ref={stageImgRef} className="w-full">
              {isImageMissingOrFailed ? (
                <div className="aspect-[4/3] w-full bg-gradient-to-br from-[#F5F7FF] to-[#E4E9FF] flex flex-col items-center justify-center p-5 text-center">
                  <div className="w-11 h-11 rounded-xl bg-white text-[var(--accent)] flex items-center justify-center shadow-xs">
                    <ActiveIcon className="w-5 h-5" />
                  </div>
                  <p className="mt-3 font-display text-sm font-semibold text-[var(--ink-primary)]">
                    {activeTech.title}
                  </p>
                  <p className="mt-0.5 font-mono-tech text-[10px] text-[var(--ink-muted)] tabular-nums">
                    {activeTech.specLabel}
                  </p>
                </div>
              ) : (
                <img
                  src={activeTech.image}
                  alt={activeTech.title}
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [activeTech.id]: true }))
                  }
                  onLoad={() => ScrollTrigger.refresh()}
                  className="aspect-[4/3] w-full object-cover"
                />
              )}
            </div>
          </div>
        </div>

        {/* 4-Tile Bento Selector Grid */}
        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4"
          role="group"
          aria-label="Clinical technology selector"
        >
          {TECHNOLOGY_HIGHLIGHTS.map((tech, idx) => {
            const Icon = TECH_ICONS[tech.id] ?? ScanLine;
            const isActive = idx === activeTechIndex;

            return (
              <button
                key={tech.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveTechIndex(idx)}
                className={`relative rounded-[20px] border p-4 text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                  isActive
                    ? 'bg-white border-[var(--accent)] ring-1 ring-[var(--accent)]/20 shadow-[0_8px_22px_-12px_rgba(91,115,245,0.28)]'
                    : 'bg-white/70 border-[var(--border-subtle)] hover:bg-white hover:border-[var(--accent)]/35 hover:-translate-y-[2px]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-3.5 right-3.5 w-2 h-2 rounded-full bg-[var(--accent)]"
                  />
                )}

                <div className="w-8 h-8 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>

                <div className="mt-3.5">
                  <span className="font-mono-tech text-[10px] text-[var(--ink-muted)] tabular-nums">
                    {tech.index}/
                  </span>
                  <h3 className="font-display text-[13.5px] font-semibold leading-snug text-[var(--ink-primary)] mt-0.5">
                    {tech.title}
                  </h3>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </AlternatingSection>
  );
}

export default TechnologySection;
