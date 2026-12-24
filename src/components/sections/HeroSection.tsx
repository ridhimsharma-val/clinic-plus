import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useLenis } from '../../hooks/useLenisGsap';

export interface HeroSectionProps {
  onHoldSlot?: () => void;
}

export function HeroSection({ onHoldSlot }: HeroSectionProps) {
  const { scrollTo } = useLenis();

  const handleHoldSlot = () => {
    if (onHoldSlot) {
      onHoldSlot();
      return;
    }
    scrollTo('#book');
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col justify-between pt-24 lg:pt-28 pb-8 lg:pb-10 px-6 lg:px-10 bg-[radial-gradient(ellipse_at_50%_54%,#EDF1FF_0%,#F7F9FF_40%,#FFFFFF_78%)]"
    >
      {/* Decorative Studio Arch Plinth & Precision Reticle Layer (sits at z-0 behind fixed ToothCanvas z-[1]) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden hidden lg:flex items-center justify-center"
      >
        <div className="relative translate-y-[-3%] w-[clamp(290px,27vw,400px)] h-[min(74vh,610px)] rounded-t-full rounded-b-[44px] bg-gradient-to-b from-[#E6ECFF]/90 via-[#F2F5FF]/70 to-transparent border-t border-x border-[#5B73F5]/[0.11] flex items-center justify-center">
          <svg
            viewBox="0 0 360 360"
            fill="none"
            className="w-[88%] h-auto -translate-y-[10%]"
          >
            <circle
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
              cx="180"
              cy="180"
              r="92"
              stroke="rgba(91,115,245,0.13)"
              strokeWidth="1"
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

      {/* Centered 3-Column Hero Frame */}
      <div className="max-w-[1280px] mx-auto w-full my-auto grid grid-cols-1 lg:grid-cols-[1.08fr_0.96fr_0.96fr] items-center gap-6 lg:gap-4">
        {/* Left Column */}
        <div className="relative z-20 max-w-[440px]">
          <span className="bg-[var(--accent-soft)] text-[var(--accent-hover)] text-xs font-medium px-3.5 py-1.5 rounded-full inline-flex w-fit">
            Precision Cosmetic &amp; Implant Studio
          </span>

          <h1 className="font-display text-[clamp(2.75rem,5.2vw,4.75rem)] font-bold leading-[1.03] tracking-[-0.035em] text-[var(--ink-primary)] mt-5">
            Dental Care
            <br />
            Made
            <br />
            <span className="text-[var(--accent)]">Simple.</span>
          </h1>

          <p className="text-[15px] leading-[1.6] text-[var(--ink-secondary)] max-w-[38ch] mt-5">
            Calm, specialist-led cosmetic and implant dentistry powered by 3D intraoral scanning and
            painless precision care.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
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

        {/* Mobile/Tablet Hero Visual (< lg) */}
        <div className="lg:hidden relative z-20 my-6">
          <div className="rounded-[28px] bg-[var(--bg-ice)] border border-[var(--border-subtle)] p-6 flex flex-col items-center text-center">
            <svg
              width="112"
              height="136"
              viewBox="0 0 112 136"
              fill="none"
              aria-hidden="true"
              className="mb-4"
            >
              <defs>
                <linearGradient id="mobileCrownGrad" x1="20" y1="12" x2="92" y2="76" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="55%" stopColor="#E4E9FF" />
                  <stop offset="100%" stopColor="#C3D0FF" />
                </linearGradient>
                <linearGradient id="mobileImplantGrad" x1="42" y1="84" x2="70" y2="128" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#9BA7C0" />
                  <stop offset="100%" stopColor="#5D6B88" />
                </linearGradient>
              </defs>
              <path
                d="M36 16c-11 0-19 8.5-19 20.5 0 14.5 7.2 27.2 12.2 35.5 2.4 4 6.7 6 11.2 6h31.2c4.5 0 8.8-2 11.2-6C87.8 63.7 95 51 95 36.5 95 24.5 87 16 76 16c-6.4 0-11.2 2.4-15.6 5.2-2.7 1.7-6.1 1.7-8.8 0C47.2 18.4 42.4 16 36 16Z"
                fill="url(#mobileCrownGrad)"
                stroke="#8EA1FF"
                strokeWidth="1.5"
              />
              <rect x="47" y="84" width="18" height="6" rx="2.5" fill="#4E5A75" />
              <path
                d="M44 92h24l-2.5 6.5H46.5L44 92Zm4.5 8.5h15l-2.2 24.5c-.3 2.3-2.2 4-4.5 4h-1.6c-2.3 0-4.2-1.7-4.5-4l-2.2-24.5Z"
                fill="url(#mobileImplantGrad)"
              />
              <path
                d="M47 104h18M48 110h16M49 116h14M50 122h12"
                stroke="#E4E9FF"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
              5-Axis Ceramic Crown · Guided Titanium Fit
            </p>
            <p className="mt-1.5 text-xs text-[var(--ink-muted)]">
              4.9★ · 4,200+ smiles restored
            </p>
          </div>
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
