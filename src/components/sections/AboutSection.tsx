import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ShieldCheck } from 'lucide-react';
import { AlternatingSection } from '../layout/AlternatingSection';

gsap.registerPlugin(ScrollTrigger);

const CLINIC_PHOTO_URL =
  'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80';

export function AboutSection() {
  const [imgFailed, setImgFailed] = useState(false);
  const metricsRef = useRef<HTMLDivElement | null>(null);
  const satisfactionRef = useRef<HTMLSpanElement | null>(null);
  const smilesRef = useRef<HTMLSpanElement | null>(null);
  const ratingRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const metricsEl = metricsRef.current;
    if (!metricsEl) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return;
    }

    const counters = { satisfaction: 0, smiles: 0, rating: 0 };

    const ctx = gsap.context(() => {
      gsap.to(counters, {
        satisfaction: 98,
        smiles: 4.2,
        rating: 4.9,
        duration: 1.2,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: metricsEl,
          start: 'top 86%',
          once: true,
        },
        onUpdate: () => {
          if (satisfactionRef.current) {
            satisfactionRef.current.textContent = `${Math.round(counters.satisfaction)}%`;
          }
          if (smilesRef.current) {
            smilesRef.current.textContent = `${counters.smiles.toFixed(1)}k+`;
          }
          if (ratingRef.current) {
            ratingRef.current.textContent = `${counters.rating.toFixed(1)}★`;
          }
        },
      });
    }, metricsRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <AlternatingSection id="about" toothSide="left" indexLabel="01 / 06" laneTag="ABOUT ALBA">
      <div className="bg-[#F5F7FF] border border-[var(--border-subtle)] rounded-[28px] p-8 lg:p-12">
        <span className="bg-[var(--accent-soft)] text-[var(--accent-hover)] text-xs font-medium px-3.5 py-1.5 rounded-full inline-flex w-fit">
          About Our Practice
        </span>

        <h2 className="mt-5 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[var(--ink-muted)] max-w-2xl">
          We deliver personalised dental care with{' '}
          <span className="text-[var(--ink-primary)]">modern precision</span> and calm comfort for
          every smile.
        </h2>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="md:col-span-5">
            {imgFailed ? (
              <div className="rounded-[20px] aspect-[4/3] w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col items-center justify-center p-6 text-center">
                <div className="w-11 h-11 rounded-2xl bg-white text-[var(--accent)] flex items-center justify-center shadow-xs">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <p className="mt-3 font-display text-sm font-semibold text-[var(--ink-primary)]">
                  Alba Dental Studio
                </p>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  Class-B Sterile Operatories · Sector 4
                </p>
              </div>
            ) : (
              <img
                src={CLINIC_PHOTO_URL}
                alt="Bright, modern Alba Dental treatment room designed for calm patient care"
                onError={() => setImgFailed(true)}
                onLoad={() => ScrollTrigger.refresh()}
                className="rounded-[20px] aspect-[4/3] w-full object-cover border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              />
            )}
          </div>

          <div className="md:col-span-7 space-y-4 text-[15px] leading-[1.65] text-[var(--ink-secondary)]">
            <p>
              Every visit starts with an unhurried conversation and a radiation-safe 3D intraoral
              scan so you see exactly what your specialist sees—paired with an itemised written
              roadmap and transparent upfront fees before any care begins.
            </p>
            <p>
              From microprocessor-guided painless anaesthesia to seven-step European Class-B
              autoclave sterilisation, our Sector 4 clinic replaces clinical rush with quiet,
              hospital-grade precision.
            </p>
          </div>
        </div>

        <div
          ref={metricsRef}
          className="grid grid-cols-3 gap-4 sm:gap-6 pt-7 mt-8 border-t border-[var(--border-subtle)]"
        >
          <div>
            <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink-primary)] tabular-nums">
              <span ref={satisfactionRef}>98%</span>
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[var(--ink-secondary)]">
              Patient Satisfaction
            </p>
          </div>

          <div>
            <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink-primary)] tabular-nums">
              <span ref={smilesRef}>4.2k+</span>
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[var(--ink-secondary)]">
              Smiles Transformed
            </p>
          </div>

          <div>
            <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink-primary)] tabular-nums">
              <span ref={ratingRef}>4.9★</span>
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[var(--ink-secondary)]">Verified Rating</p>
          </div>
        </div>
      </div>
    </AlternatingSection>
  );
}

export default AboutSection;
