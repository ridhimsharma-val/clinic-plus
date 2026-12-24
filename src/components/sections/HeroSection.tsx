import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { useLenis } from '../../hooks/useLenisGsap';
import { PrintGrainOverlay } from '../ui/PrintGrainOverlay';

gsap.registerPlugin(ScrollTrigger);

export interface HeroSectionProps {
  onHoldSlot?: () => void;
  introComplete?: boolean;
}

interface AnatomyPin {
  id: 'porcelain' | 'margin' | 'titanium';
  title: string;
  detail: string;
  positionClass: string;
  popoverClass: string;
}

const ANATOMY_PINS: readonly AnatomyPin[] = [
  {
    id: 'porcelain',
    title: 'Layered E-max Porcelain',
    detail: 'Hand-finished translucent ceramic matched to neighboring enamel shades.',
    positionClass: 'top-[13%] left-[2%]',
    popoverClass: 'right-8 -top-5',
  },
  {
    id: 'margin',
    title: '±25 µm Milled Margin',
    detail: 'Digitally contoured 5-axis seating collar designed for seamless gum fit.',
    positionClass: 'top-[62%] left-[15%]',
    popoverClass: 'left-8 -top-4',
  },
  {
    id: 'titanium',
    title: 'Grade 5 Titanium',
    detail: 'Biocompatible threaded fixture supporting natural bite strength.',
    positionClass: 'top-[78%] right-[16%]',
    popoverClass: 'left-8 -top-4',
  },
] as const;

export function HeroSection({ onHoldSlot, introComplete = true }: HeroSectionProps) {
  const { scrollTo } = useLenis();
  const [activePinId, setActivePinId] = useState<AnatomyPin['id'] | null>(null);
  const [pinsVisible, setPinsVisible] = useState(true);

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const pinsLayerRef = useRef<HTMLDivElement | null>(null);
  const headlineLinesRef = useRef<HTMLHeadingElement | null>(null);
  const hasRevealedHeadlineRef = useRef(false);
  const archRef = useRef<HTMLDivElement | null>(null);
  const reticleGroupRef = useRef<SVGSVGElement | null>(null);
  const outerDashedRingRef = useRef<SVGCircleElement | null>(null);
  const innerRingRef = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    const sectionEl = heroSectionRef.current;
    const archEl = archRef.current;
    const reticleEl = reticleGroupRef.current;
    const outerRingEl = outerDashedRingRef.current;
    const innerRingEl = innerRingRef.current;

    if (!sectionEl || !archEl || !reticleEl || !outerRingEl || !innerRingEl) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return;
    }

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(min-width: 1024px)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionEl,
            start: 'top top',
            end: 'bottom 25%',
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });

        tl.fromTo(
          reticleEl,
          { scale: 1, opacity: 1 },
          { scale: 1.38, opacity: 0, ease: 'none', force3D: true },
          0,
        )
          .fromTo(
            outerRingEl,
            { rotation: 0 },
            { rotation: 36, svgOrigin: '180 180', ease: 'none' },
            0,
          )
          .fromTo(
            innerRingEl,
            { rotation: 0 },
            { rotation: -24, svgOrigin: '180 180', ease: 'none' },
            0,
          )
          .fromTo(
            archEl,
            { scale: 1, opacity: 1 },
            { scale: 0.94, opacity: 0.15, ease: 'none', force3D: true },
            0,
          );
      });
    }, sectionEl);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  // Masked line reveal on Hero headline lines once intro curtain lifts (or at load if skipped)
  useEffect(() => {
    if (!introComplete || hasRevealedHeadlineRef.current) {
      return;
    }
    hasRevealedHeadlineRef.current = true;

    const headingEl = headlineLinesRef.current;
    if (!headingEl) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lines = headingEl.querySelectorAll<HTMLElement>('[data-hero-line]');
    if (lines.length === 0) {
      return;
    }

    if (prefersReducedMotion) {
      gsap.set(lines, { yPercent: 0, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lines,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
        },
      );
    }, headingEl);

    return () => {
      ctx.revert();
    };
  }, [introComplete]);

  // Hide Hero anatomy pins on scroll > 40px and close active popover on Escape or outside click
  useEffect(() => {
    const handleScroll = () => {
      const shouldShow = window.scrollY <= 40;
      setPinsVisible((prev) => (prev === shouldShow ? prev : shouldShow));
      if (!shouldShow) {
        setActivePinId(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActivePinId(null);
      }
    };

    const handleOutsideClick = (event: MouseEvent) => {
      const layer = pinsLayerRef.current;
      if (layer && !layer.contains(event.target as Node)) {
        setActivePinId(null);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleOutsideClick);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  const handleHoldSlot = () => {
    if (onHoldSlot) {
      onHoldSlot();
      return;
    }
    scrollTo('#book');
  };

  return (
    <section
      ref={heroSectionRef}
      id="hero"
      className="relative min-h-screen flex flex-col justify-between pt-16 pb-5 sm:pt-20 sm:pb-6 lg:pt-28 lg:pb-10 px-6 lg:px-10 bg-[radial-gradient(ellipse_at_50%_54%,#EDF1FF_0%,#F7F9FF_40%,#FFFFFF_78%)]"
    >
      {/* Decorative Studio Architectural Grid, Arch Plinth & Precision Reticle Layer (z-0 behind fixed ToothCanvas z-[1]) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden hidden lg:flex items-center justify-center"
      >
        {/* Whisper-quiet 48px architectural engineering grid faded via radial mask */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(91,115,245,0.048) 1px, transparent 1px), linear-gradient(to bottom, rgba(91,115,245,0.048) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            WebkitMaskImage:
              'radial-gradient(ellipse 58% 68% at 50% 48%, black 22%, transparent 78%)',
            maskImage:
              'radial-gradient(ellipse 58% 68% at 50% 48%, black 22%, transparent 78%)',
          }}
        />

        <div
          ref={archRef}
          className="relative overflow-hidden translate-y-[-3%] w-[clamp(290px,27vw,400px)] h-[min(74vh,610px)] rounded-t-full rounded-b-[44px] bg-gradient-to-b from-[#E6ECFF]/90 via-[#F2F5FF]/70 to-transparent border-t border-x border-[#5B73F5]/[0.11] flex items-center justify-center will-change-transform"
        >
          <PrintGrainOverlay />

          <svg
            ref={reticleGroupRef}
            viewBox="0 0 360 360"
            fill="none"
            className="w-[88%] h-auto -translate-y-[10%] will-change-transform"
          >
            <circle
              ref={outerDashedRingRef}
              cx="180"
              cy="180"
              r="164"
              stroke="rgba(91,115,245,0.10)"
              strokeWidth="1"
              strokeDasharray="4 7"
            />
            <circle
              cx="180"
              cy="180"
              r="128"
              stroke="rgba(91,115,245,0.13)"
              strokeWidth="1"
            />
            <circle
              ref={innerRingRef}
              cx="180"
              cy="180"
              r="92"
              stroke="rgba(91,115,245,0.13)"
              strokeWidth="1"
              strokeDasharray="24 10"
            />
            <line
              x1="180"
              y1="48"
              x2="180"
              y2="56"
              stroke="rgba(91,115,245,0.28)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <line
              x1="312"
              y1="180"
              x2="304"
              y2="180"
              stroke="rgba(91,115,245,0.28)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <line
              x1="180"
              y1="312"
              x2="180"
              y2="304"
              stroke="rgba(91,115,245,0.28)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <line
              x1="48"
              y1="180"
              x2="56"
              y2="180"
              stroke="rgba(91,115,245,0.28)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Desktop Tap-to-Inspect Anatomy Pins (lg: only, z-20 above crown, auto-hides past scrollY > 40) */}
      <div
        ref={pinsLayerRef}
        className={`hidden lg:flex pointer-events-none absolute inset-0 z-20 items-center justify-center transition-opacity duration-300 ${
          pinsVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="relative translate-y-[-3%] w-[clamp(290px,27vw,400px)] h-[min(74vh,610px)]">
          {ANATOMY_PINS.map((pin) => {
            const isOpen = pinsVisible && activePinId === pin.id;

            return (
              <div
                key={pin.id}
                className={`absolute ${pin.positionClass} ${
                  pinsVisible ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <button
                  type="button"
                  aria-label={`Inspect ${pin.title}`}
                  aria-expanded={isOpen}
                  onClick={() =>
                    setActivePinId((prev) => (prev === pin.id ? null : pin.id))
                  }
                  className="relative w-6 h-6 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <span
                    aria-hidden="true"
                    className="absolute w-4 h-4 rounded-full bg-[var(--accent)]/35 motion-safe:animate-ping motion-reduce:hidden"
                  />
                  <span
                    aria-hidden="true"
                    className={`relative w-2 h-2 rounded-full transition-transform duration-200 ring-4 ${
                      isOpen
                        ? 'bg-[var(--accent-hover)] ring-[var(--accent)]/30 scale-125'
                        : 'bg-[var(--accent)] ring-[var(--accent)]/15'
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    role="dialog"
                    aria-label={pin.title}
                    className={`absolute ${pin.popoverClass} z-30 w-[230px] bg-white/95 backdrop-blur-md border border-[var(--border-subtle)] rounded-2xl p-4 shadow-xl text-left`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-[13px] font-semibold leading-snug text-[var(--ink-primary)]">
                        {pin.title}
                      </p>
                      <button
                        type="button"
                        aria-label={`Close ${pin.title}`}
                        onClick={() => setActivePinId(null)}
                        className="w-5 h-5 rounded-full text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-ice)] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="mt-1.5 text-[12px] leading-[1.5] text-[var(--ink-secondary)]">
                      {pin.detail}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Centered 3-Column Hero Frame */}
      <div className="max-w-[1280px] mx-auto w-full my-auto grid grid-cols-1 lg:grid-cols-[1.08fr_0.96fr_0.96fr] items-center gap-1 lg:gap-4">
        {/* Left Column */}
        <div className="relative z-20 max-w-[440px]">
          <span className="bg-[var(--accent-soft)] text-[var(--accent-hover)] text-xs font-medium px-3.5 py-1.5 rounded-full inline-flex w-fit">
            Precision Cosmetic &amp; Implant Studio
          </span>

          <h1
            ref={headlineLinesRef}
            aria-label="Dental Care Made Simple."
            className="font-display text-[clamp(2.35rem,8.5vw,3rem)] lg:text-[clamp(2.75rem,5.2vw,4.75rem)] font-bold leading-[1.03] tracking-[-0.035em] text-[var(--ink-primary)] mt-3.5 lg:mt-5"
          >
            <span className="block overflow-hidden">
              <span data-hero-line className="block will-change-transform">
                Dental Care
              </span>
            </span>
            <span className="block overflow-hidden">
              <span data-hero-line className="block will-change-transform">
                Made
              </span>
            </span>
            <span className="block overflow-hidden">
              <span
                data-hero-line
                className="block text-[var(--accent)] will-change-transform"
              >
                Simple.
              </span>
            </span>
          </h1>

          <p className="text-[14.5px] lg:text-[15px] leading-[1.55] lg:leading-[1.6] text-[var(--ink-secondary)] max-w-[38ch] mt-3 lg:mt-5">
            Calm, specialist-led cosmetic and implant dentistry powered by 3D intraoral scanning and
            painless precision care.
          </p>

          <div className="mt-5 lg:mt-7 flex flex-wrap items-center gap-4">
            <a
              href="#book"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('#book');
              }}
              className="bg-[var(--accent)] text-white rounded-full px-6 py-3 text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors inline-flex items-center gap-1.5 active:scale-[0.985]"
            >
              <span>Book Consultation</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={() => scrollTo('#services')}
              className="text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] px-2 py-3 transition-colors cursor-pointer"
            >
              Explore Treatments
            </button>
          </div>
        </div>

        {/* Center Lane — Open landing space for fixed ToothCanvas crown + implant */}
        <div aria-hidden="true" className="hidden lg:block min-h-[500px]" />

        {/* Right Column — Trust Pill, Connected Glass Callout Chips & Quick Slot Card */}
        <div className="relative z-20 hidden lg:flex flex-col items-end justify-center gap-5 w-full">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/85 backdrop-blur-md border border-[var(--border-subtle)] px-4 py-1.5 text-xs font-medium text-[var(--ink-primary)] shadow-sm">
            <span className="text-[var(--accent)] font-semibold">4.9★</span>
            <span className="text-[var(--ink-muted)]">·</span>
            <span>4,200+ smiles restored</span>
          </div>

          {/* Callout Chip 1 — Crown */}
          <div className="flex items-center w-full justify-end -ml-2 xl:-ml-4">
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full bg-[var(--accent)] ring-4 ring-[var(--accent)]/15 shrink-0"
            />
            <span
              aria-hidden="true"
              className="flex-1 min-w-12 h-px bg-[var(--accent)]/40"
            />
            <div className="bg-white/85 backdrop-blur-md border border-[var(--border-subtle)] rounded-2xl px-4 py-2.5 shadow-[0_8px_24px_-12px_rgba(14,21,37,0.12)] text-left shrink-0">
              <p className="font-display text-[13px] font-semibold text-[var(--ink-primary)] whitespace-nowrap">
                5-Axis Ceramic Crown
              </p>
              <p className="font-mono-tech text-[10.5px] text-[var(--ink-muted)] whitespace-nowrap mt-0.5">
                Natural Translucency
              </p>
            </div>
          </div>

          {/* Callout Chip 2 — Implant */}
          <div className="flex items-center w-full justify-end -ml-6 xl:-ml-8 mr-4 xl:mr-6">
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full bg-[var(--accent)] ring-4 ring-[var(--accent)]/15 shrink-0"
            />
            <span
              aria-hidden="true"
              className="flex-1 min-w-12 h-px bg-[var(--accent)]/40"
            />
            <div className="bg-white/85 backdrop-blur-md border border-[var(--border-subtle)] rounded-2xl px-4 py-2.5 shadow-[0_8px_24px_-12px_rgba(14,21,37,0.12)] text-left shrink-0">
              <p className="font-display text-[13px] font-semibold text-[var(--ink-primary)] whitespace-nowrap">
                Guided Titanium Fit
              </p>
              <p className="font-mono-tech text-[10.5px] text-[var(--ink-muted)] whitespace-nowrap mt-0.5">
                Micron Precision
              </p>
            </div>
          </div>

          {/* Lower-Right Quick Availability Card */}
          <div className="mt-2 w-full max-w-[264px] bg-white/88 backdrop-blur-md border border-[var(--border-subtle)] hover:border-[var(--accent)]/35 rounded-2xl p-4 shadow-[0_14px_34px_-18px_rgba(14,21,37,0.14)] transition-all duration-200">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
              <span className="font-mono-tech text-[10px] tracking-[0.12em] uppercase text-[var(--ink-muted)]">
                Next Available Slot
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-2 mt-2">
              <span className="font-display text-[16px] font-bold text-[var(--ink-primary)] tabular-nums">
                Today, 5:30 PM
              </span>
              <span className="text-[12.5px] text-[var(--ink-secondary)] tabular-nums">
                From ₹500
              </span>
            </div>

            <button
              type="button"
              onClick={handleHoldSlot}
              className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors cursor-pointer"
            >
              <span>Hold This Slot</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Hero Landing Stage (< lg) — Strictly centered frosted arch & reticle rings behind ToothCanvas z-[1] */}
        <div
          data-mobile-hero-stage
          className="lg:hidden relative z-0 mx-auto mt-3 mb-1.5 w-full max-w-[340px] h-[248px] sm:h-[300px] flex items-center justify-center"
        >
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-0 -translate-x-1/2 w-[210px] sm:w-[240px] h-full rounded-t-full rounded-b-[36px] bg-gradient-to-b from-[#E6ECFF]/90 via-[#F2F5FF]/70 to-transparent border-t border-x border-[#5B73F5]/[0.11]"
          />

          <svg
            aria-hidden="true"
            viewBox="0 0 280 280"
            fill="none"
            className="absolute left-1/2 top-[30%] -translate-x-1/2 -translate-y-1/2 pointer-events-none w-[184px] sm:w-[216px] h-auto"
          >
            <circle
              cx="140"
              cy="140"
              r="126"
              stroke="rgba(91,115,245,0.10)"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
            <circle
              cx="140"
              cy="140"
              r="98"
              stroke="rgba(91,115,245,0.12)"
              strokeWidth="1"
            />
            <circle
              cx="140"
              cy="140"
              r="70"
              stroke="rgba(91,115,245,0.12)"
              strokeWidth="1"
            />
          </svg>
        </div>

        {/* Dedicated centered spec pill row directly below the mobile arch */}
        <div className="lg:hidden relative z-20 flex items-center justify-center gap-2 mt-2 mb-4">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono-tech text-[10.5px] text-[var(--ink-secondary)] bg-white/85 backdrop-blur-sm border border-[var(--border-subtle)] px-3 py-1 rounded-full shadow-[0_4px_14px_-6px_rgba(14,21,37,0.08)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" aria-hidden="true" />
            <span>5-Axis Ceramic</span>
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono-tech text-[10.5px] text-[var(--ink-secondary)] bg-white/85 backdrop-blur-sm border border-[var(--border-subtle)] px-3 py-1 rounded-full shadow-[0_4px_14px_-6px_rgba(14,21,37,0.08)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" aria-hidden="true" />
            <span>Titanium Fit</span>
          </span>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-[1280px] mx-auto w-full relative z-20 flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[var(--border-subtle)]/70">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-[var(--ink-secondary)]">
          <span>Comfort First</span>
          <span className="text-[var(--ink-muted)]">·</span>
          <span>Same-Day 3D Scans</span>
          <span className="text-[var(--ink-muted)]">·</span>
          <span>Transparent ₹ Pricing</span>
        </div>

        <button
          type="button"
          onClick={() => scrollTo('#about')}
          className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
}

export default HeroSection;
