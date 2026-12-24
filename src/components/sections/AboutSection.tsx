import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ShieldCheck } from 'lucide-react';
import { AlternatingSection } from '../layout/AlternatingSection';
import { SectionLabel } from '../ui/SectionLabel';

gsap.registerPlugin(ScrollTrigger);

const CLINIC_PHOTO_URL =
  'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80';

const HEADLINE_WORDS = [
  { text: 'We', accent: false },
  { text: 'deliver', accent: false },
  { text: 'personalised', accent: false },
  { text: 'dental', accent: false },
  { text: 'care', accent: false },
  { text: 'with', accent: false },
  { text: 'modern', accent: true },
  { text: 'precision', accent: true },
  { text: 'and', accent: false },
  { text: 'calm', accent: false },
  { text: 'comfort', accent: false },
  { text: 'for', accent: false },
  { text: 'every', accent: false },
  { text: 'smile.', accent: false },
] as const;

const FULL_HEADLINE = HEADLINE_WORDS.map((word) => word.text).join(' ');

export function AboutSection() {
  const [imgFailed, setImgFailed] = useState(false);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const metricsRef = useRef<HTMLDivElement | null>(null);
  const satisfactionRef = useRef<HTMLSpanElement | null>(null);
  const smilesRef = useRef<HTMLSpanElement | null>(null);
  const ratingRef = useRef<HTMLSpanElement | null>(null);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const headlineEl = headlineRef.current;
    const metricsEl = metricsRef.current;
    if (!metricsEl && !headlineEl) {
      return;
    }

    if (prefersReducedMotion) {
      return;
    }

    const counters = { satisfaction: 0, smiles: 0, rating: 0 };

    const ctx = gsap.context(() => {
      if (headlineEl) {
        const wordEls = headlineEl.querySelectorAll<HTMLElement>('[data-read-word]');
        if (wordEls.length > 0) {
          gsap.fromTo(
            wordEls,
            { color: '#B8C2D6' },
            {
              color: (_index: number, el: HTMLElement) =>
                el.dataset.accent === 'true' ? '#5B73F5' : '#0E1525',
              stagger: 0.08,
              ease: 'none',
              scrollTrigger: {
                trigger: headlineEl,
                start: 'top 80%',
                end: 'center 48%',
                scrub: 0.4,
                invalidateOnRefresh: true,
              },
            },
          );
        }
      }

      if (metricsEl) {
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
      }
    });

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  return (
    <AlternatingSection id="about" toothSide="left" indexLabel="01 / 06" laneTag="ABOUT ALBA">
      <div className="bg-[#F5F7FF]/88 lg:bg-[#F5F7FF] backdrop-blur-[2px] lg:backdrop-blur-none border border-[var(--border-subtle)] rounded-[28px] p-7 sm:p-9 lg:p-12">
        <SectionLabel>About Our Practice</SectionLabel>

        <h2
          ref={headlineRef}
          aria-label={FULL_HEADLINE}
          className="font-display text-[clamp(1.8rem,3vw,2.6rem)] font-bold leading-[1.15] tracking-[-0.03em] text-balance mt-5"
        >
          {HEADLINE_WORDS.map((word, index) => (
            <span key={`${word.text}-${index}`}>
              <span
                aria-hidden="true"
                data-read-word
                data-accent={word.accent ? 'true' : 'false'}
                className={
                  prefersReducedMotion
                    ? word.accent
                      ? 'text-[var(--accent)]'
                      : 'text-[#0E1525]'
                    : word.accent
                      ? 'font-bold'
                      : 'font-semibold'
                }
                style={prefersReducedMotion ? undefined : { color: '#B8C2D6' }}
              >
                {word.text}
              </span>
              {index < HEADLINE_WORDS.length - 1 ? ' ' : ''}
            </span>
          ))}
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
