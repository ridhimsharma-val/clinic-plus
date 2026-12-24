import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ShieldCheck } from 'lucide-react';
import { AlternatingSection } from '../layout/AlternatingSection';
import { SectionLabel } from '../ui/SectionLabel';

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
      <div className="bg-[var(--bg-ice)] border border-[var(--border-subtle)] rounded-[28px] p-7 sm:p-9 lg:p-12">
        <SectionLabel>About Our Practice</SectionLabel>

        <h2 className="font-display text-[clamp(1.8rem,3vw,2.6rem)] font-bold leading-[1.15] tracking-[-0.03em] text-balance mt-5">
          <span className="text-[var(--ink-muted)] font-semibold">
            We deliver personalised dental care with{' '}
          </span>
          <span className="text-[var(--ink-primary)]">modern precision</span>
          <span className="text-[var(--ink-muted)] font-semibold">
            {' '}
            and calm comfort for every smile.
          </span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 items-center mt-8">
          <div className="md:col-span-5">
            {imgFailed ? (
              <div className="rounded-[20px] aspect-[4/3] w-full bg-gradient-to-br from-[#F5F7FF] to-[#E4E9FF] border border-[var(--border-subtle)] flex flex-col items-center justify-center p-6 text-center">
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
              Every visit begins with digital diagnosis and unhurried appointments—a radiation-safe
              3D intraoral scan lets you see what your specialist sees before choosing any step.
            </p>
            <p>
              You receive an itemised upfront ₹ estimate with zero hidden fees, paired with
              microprocessor-guided comfort and hospital-grade European Class-B sterilisation.
            </p>
          </div>
        </div>

        <div
          ref={metricsRef}
          className="grid grid-cols-3 gap-5 pt-7 mt-8 border-t border-[var(--border-subtle)]"
        >
          <div>
            <p className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tabular-nums tracking-[-0.03em] text-[var(--ink-primary)]">
              <span ref={satisfactionRef}>98%</span>
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[var(--ink-secondary)]">
              Patient Satisfaction
            </p>
          </div>

          <div>
            <p className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tabular-nums tracking-[-0.03em] text-[var(--ink-primary)]">
              <span ref={smilesRef}>4.2k+</span>
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[var(--ink-secondary)]">
              Smiles Transformed
            </p>
          </div>

          <div>
            <p className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tabular-nums tracking-[-0.03em] text-[var(--ink-primary)]">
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
