import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useLenis } from '../../hooks/useLenisGsap';

export function HeroSection() {
  const { scrollTo } = useLenis();

  return (
    <section
      id="hero"
      className="relative z-0 min-h-screen flex flex-col justify-between pt-28 pb-10 px-6 lg:px-14 bg-[radial-gradient(ellipse_at_50%_54%,#EDF1FF_0%,#F7F9FF_40%,#FFFFFF_78%)]"
    >
      <div className="max-w-[1440px] mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
        {/* Left Column */}
        <div className="lg:col-span-4 relative z-20 max-w-lg my-auto">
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

        {/* Center Lane — Kept clear for the floating 3D porcelain crown & titanium implant */}
        <div aria-hidden="true" className="hidden lg:block lg:col-span-4" />

        {/* Right Side Technical Callouts (Desktop) */}
        <div className="relative z-20 hidden lg:flex lg:col-span-4 flex-col items-end justify-between my-auto gap-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/80 backdrop-blur-md border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)]">
            <span className="text-[var(--accent)] font-semibold">4.9★</span>
            <span className="text-[var(--ink-muted)]">·</span>
            <span>4,200+ smiles restored</span>
          </div>

          <div className="flex flex-col items-end gap-16 w-full max-w-[290px]">
            <div className="flex items-center gap-3.5 w-full justify-end">
              <div className="flex items-center shrink-0" aria-hidden="true">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                <span className="w-14 xl:w-20 h-px bg-[var(--accent)]/35" />
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-[var(--ink-primary)]">
                  5-Axis Ceramic Crown
                </p>
                <p className="font-mono-tech text-[11px] text-[var(--ink-muted)] mt-0.5">
                  Natural Translucency
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 w-full justify-end">
              <div className="flex items-center shrink-0" aria-hidden="true">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                <span className="w-14 xl:w-20 h-px bg-[var(--accent)]/35" />
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-[var(--ink-primary)]">
                  Guided Titanium Fit
                </p>
                <p className="font-mono-tech text-[11px] text-[var(--ink-muted)] mt-0.5">
                  Micron Precision
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile/Tablet Hero Visual (< lg) */}
        <div className="lg:hidden relative z-20 my-8">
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
      <div className="max-w-[1440px] mx-auto w-full relative z-20 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[var(--border-subtle)]/70">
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
