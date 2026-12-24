import { useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Globe2, UserCheck } from 'lucide-react';
import { DENTAL_SPECIALISTS } from '../../data/clinic';
import type { DentalSpecialist } from '../../data/clinic';
import { AlternatingSection } from '../layout/AlternatingSection';
import { SectionLabel } from '../ui/SectionLabel';

export interface TeamSectionProps {
  onBookDoctor: (doctorName: string) => void;
}

interface SpecialistCardProps {
  specialist: DentalSpecialist;
  onBookDoctor: (doctorName: string) => void;
}

function SpecialistCard({ specialist, onBookDoctor }: SpecialistCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="bg-[#F8F9FF] border border-[var(--border-subtle)] rounded-[22px] p-5 flex flex-col justify-between">
      <div>
        <div className="relative overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] aspect-[4/3]">
          {imgFailed ? (
            <div className="w-full h-full bg-gradient-to-br from-[#F5F7FF] to-[#E4E9FF] flex flex-col items-center justify-center p-4 text-center">
              <div className="w-10 h-10 rounded-xl bg-white text-[var(--accent)] flex items-center justify-center shadow-xs">
                <UserCheck className="w-5 h-5" />
              </div>
              <p className="mt-2 font-display text-xs font-semibold text-[var(--ink-primary)]">
                {specialist.name}
              </p>
            </div>
          ) : (
            <img
              src={specialist.portraitUrl}
              alt={`${specialist.name} — ${specialist.specialty}`}
              onError={() => setImgFailed(true)}
              onLoad={() => ScrollTrigger.refresh()}
              className="w-full h-full object-cover object-top"
            />
          )}

          <span className="absolute bottom-3 left-3 font-mono-tech text-[10px] tracking-[0.12em] uppercase px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[var(--ink-primary)] border border-[var(--border-subtle)] tabular-nums">
            {specialist.experienceYears}+ YRS EXP
          </span>
        </div>

        <h3 className="mt-4 font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink-primary)]">
          {specialist.name}
        </h3>
        <p className="mt-0.5 text-xs font-semibold text-[var(--accent-hover)]">
          {specialist.specialty}
        </p>
        <p className="mt-1 text-[12px] text-[var(--ink-muted)]">{specialist.credentials}</p>

        <p className="mt-3 text-[13.5px] leading-[1.55] text-[var(--ink-secondary)]">
          {specialist.bio}
        </p>
      </div>

      <div className="mt-4 pt-3.5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
          <Globe2 className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
          <span>{specialist.languages.join(' · ')}</span>
        </span>

        <button
          type="button"
          onClick={() => onBookDoctor(specialist.name)}
          className="text-xs font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)] inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <span>Consult</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
}

export function TeamSection({ onBookDoctor }: TeamSectionProps) {
  return (
    <AlternatingSection
      id="team"
      toothSide="left"
      indexLabel="05 / 06"
      laneTag="SPECIALISTS"
    >
      <div className="bg-white border border-[var(--border-subtle)] shadow-[0_24px_60px_-30px_rgba(91,115,245,0.14)] rounded-[28px] p-7 sm:p-9 lg:p-12">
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

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {DENTAL_SPECIALISTS.map((specialist) => (
            <SpecialistCard
              key={specialist.id}
              specialist={specialist}
              onBookDoctor={onBookDoctor}
            />
          ))}
        </div>
      </div>
    </AlternatingSection>
  );
}

export default TeamSection;
