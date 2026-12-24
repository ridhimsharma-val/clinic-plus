import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Globe2, UserCheck } from 'lucide-react';
import { DENTAL_SPECIALISTS } from '../../data/clinic';
import { AlternatingSection } from '../layout/AlternatingSection';
import { SectionLabel } from '../ui/SectionLabel';

export interface TeamSectionProps {
  onBookDoctor: (doctorName: string) => void;
}

export function TeamSection({ onBookDoctor }: TeamSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedPortraits, setFailedPortraits] = useState<Record<string, boolean>>({});
  const hasMountedRef = useRef(false);
  const portraitRef = useRef<HTMLDivElement | null>(null);
  const detailRef = useRef<HTMLDivElement | null>(null);

  const activeDoctor = DENTAL_SPECIALISTS[activeIndex] ?? DENTAL_SPECIALISTS[0];
  const isPortraitFailed = Boolean(failedPortraits[activeDoctor.id]);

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
      if (portraitRef.current) {
        gsap.fromTo(
          portraitRef.current,
          {
            clipPath: 'inset(0% 0% 10% 0% round 22px)',
            scale: 1.05,
            opacity: 0.4,
          },
          {
            clipPath: 'inset(0% 0% 0% 0% round 22px)',
            scale: 1,
            opacity: 1,
            duration: 0.42,
            ease: 'power2.out',
          },
        );
      }

      if (detailRef.current) {
        const items = detailRef.current.querySelectorAll<HTMLElement>('[data-team-item]');
        if (items.length > 0) {
          gsap.fromTo(
            items,
            { opacity: 0, y: 8 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.045,
              duration: 0.28,
              ease: 'power2.out',
            },
          );
        }
      }
    });

    return () => {
      ctx.revert();
    };
  }, [activeIndex]);

  return (
    <AlternatingSection
      id="team"
      toothSide="left"
      indexLabel="05 / 06"
      laneTag="SPECIALISTS"
    >
      <div className="bg-white/88 lg:bg-white backdrop-blur-[2px] lg:backdrop-blur-none border border-[var(--border-subtle)] shadow-[0_24px_60px_-30px_rgba(91,115,245,0.14)] rounded-[28px] p-7 sm:p-9 lg:p-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <SectionLabel>Clinical Team</SectionLabel>
            <h2 className="font-display text-[clamp(1.75rem,2.8vw,2.35rem)] font-bold tracking-[-0.03em] leading-[1.1] text-[var(--ink-primary)] mt-4">
              Meet Your Dental Specialists
            </h2>
            <p className="mt-2.5 text-[15px] text-[var(--ink-secondary)] max-w-[52ch]">
              Every discipline—from guided implants to clear aligners—is led by an MDS specialist.
            </p>
          </div>

          <span className="font-mono-tech text-[11px] tracking-[0.12em] uppercase text-[var(--ink-muted)] px-3 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[#F8F9FF] tabular-nums shrink-0">
            04 SPECIALISTS
          </span>
        </div>

        {/* Featured Specialist Spotlight */}
        <div className="mt-8 bg-[#F8F9FF] border border-[var(--border-subtle)] rounded-[24px] p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5 overflow-hidden rounded-[22px]">
            <div
              ref={portraitRef}
              className="relative overflow-hidden rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] aspect-[4/3] sm:aspect-[5/6]"
            >
              {isPortraitFailed ? (
                <div className="w-full h-full bg-gradient-to-br from-[#F5F7FF] to-[#E4E9FF] flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-white text-[var(--accent)] flex items-center justify-center shadow-xs">
                    <UserCheck className="w-6 h-6" />
                  </div>
                  <p className="mt-3 font-display text-sm font-semibold text-[var(--ink-primary)]">
                    {activeDoctor.name}
                  </p>
                </div>
              ) : (
                <img
                  src={activeDoctor.portraitUrl}
                  alt={`${activeDoctor.name} — ${activeDoctor.specialty}`}
                  onError={() =>
                    setFailedPortraits((prev) => ({ ...prev, [activeDoctor.id]: true }))
                  }
                  onLoad={() => ScrollTrigger.refresh()}
                  className="w-full h-full object-cover object-top"
                />
              )}

              <span className="absolute bottom-3 left-3 font-mono-tech text-[10px] tracking-[0.12em] uppercase px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[var(--ink-primary)] border border-[var(--border-subtle)] tabular-nums">
                {activeDoctor.experienceYears}+ YRS EXP
              </span>
            </div>
          </div>

          <div ref={detailRef} className="md:col-span-7 flex flex-col justify-between gap-5">
            <div>
              <span
                data-team-item
                className="inline-flex items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-hover)] text-xs font-medium px-3 py-1"
              >
                {activeDoctor.specialty}
              </span>

              <h3
                data-team-item
                className="mt-3 font-display text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-[var(--ink-primary)]"
              >
                {activeDoctor.name}
              </h3>

              <p data-team-item className="mt-1 text-xs font-medium text-[var(--ink-muted)]">
                {activeDoctor.credentials}
              </p>

              <p
                data-team-item
                className="mt-4 text-[14.5px] leading-[1.65] text-[var(--ink-secondary)]"
              >
                {activeDoctor.bio}
              </p>
            </div>

            <div
              data-team-item
              className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4"
            >
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                <Globe2 className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                <span>{activeDoctor.languages.join(' · ')}</span>
              </span>

              <button
                type="button"
                onClick={() => onBookDoctor(activeDoctor.name)}
                className="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-full px-5 py-2.5 text-sm font-medium inline-flex items-center gap-1.5 transition-colors active:scale-[0.985] cursor-pointer"
              >
                <span>Consult {activeDoctor.name}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 4 Bottom Doctor Selector Mini-Cards */}
        <div
          className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3"
          role="group"
          aria-label="Select dental specialist"
        >
          {DENTAL_SPECIALISTS.map((doc, idx) => {
            const isSelected = idx === activeIndex;
            const thumbFailed = Boolean(failedPortraits[doc.id]);

            return (
              <button
                key={doc.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`rounded-[18px] border p-3.5 text-left hover:-translate-y-[2px] transition-all duration-200 cursor-pointer flex items-center gap-3 ${
                  isSelected
                    ? 'bg-white border-[var(--accent)] ring-1 ring-[var(--accent)]/20 shadow-[0_10px_24px_-14px_rgba(91,115,245,0.28)]'
                    : 'bg-[#F8F9FF] border-[var(--border-subtle)] hover:bg-white hover:border-[var(--accent)]/35'
                }`}
              >
                <div className="w-10 h-10 rounded-full overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface)] shrink-0 flex items-center justify-center">
                  {thumbFailed ? (
                    <UserCheck className="w-4 h-4 text-[var(--accent)]" />
                  ) : (
                    <img
                      src={doc.portraitUrl}
                      alt=""
                      aria-hidden="true"
                      onError={() =>
                        setFailedPortraits((prev) => ({ ...prev, [doc.id]: true }))
                      }
                      className="w-full h-full object-cover object-top"
                    />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="font-display text-xs sm:text-[13px] font-semibold text-[var(--ink-primary)] truncate">
                    {doc.name}
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)] truncate mt-0.5">
                    {doc.specialty}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </AlternatingSection>
  );
}

export default TeamSection;
