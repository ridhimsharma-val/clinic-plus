import { useCallback, useEffect, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AlternatingSection } from './components/layout/AlternatingSection';
import { Navbar } from './components/layout/Navbar';
import { AboutSection } from './components/sections/AboutSection';
import { HeroSection } from './components/sections/HeroSection';
import { ProcessSection } from './components/sections/ProcessSection';
import { ServicesSection } from './components/sections/ServicesSection';
import { TechnologySection } from './components/sections/TechnologySection';
import { ToothCanvas } from './components/three/ToothCanvas';
import { LenisProvider, useLenis } from './hooks/useLenisGsap';
import { useToothChoreography } from './hooks/useToothChoreography';

interface PlaceholderCardProps {
  title: string;
  toothSide: 'left' | 'right';
  surface?: 'ice' | 'white';
  description: string;
}

function AlternatingPlaceholderCard({
  title,
  toothSide,
  surface = 'ice',
  description,
}: PlaceholderCardProps) {
  const bgClass = surface === 'ice' ? 'bg-[var(--bg-ice)]' : 'bg-white';
  const expandDirection = toothSide === 'left' ? 'Expands Right' : 'Expands Left';

  return (
    <div
      className={`rounded-[28px] ${bgClass} border border-[var(--border-subtle)] min-h-[420px] p-8 lg:p-12 flex flex-col justify-between`}
    >
      <div>
        <span className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] text-[var(--accent-hover)] px-3 py-1 font-mono-tech text-[11px] uppercase tracking-[0.12em]">
          Tooth {toothSide.toUpperCase()} · {expandDirection}
        </span>
        <h2 className="mt-5 font-display text-3xl lg:text-4xl font-bold tracking-tight text-[var(--ink-primary)]">
          {title}
        </h2>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--ink-secondary)]">
          {description}
        </p>
      </div>

      <div className="mt-10 pt-6 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-mono-tech text-[var(--ink-muted)]">
        <span>UPCOMING PHASE PLACEHOLDER</span>
        <span>COL-SPAN-8 PANEL</span>
      </div>
    </div>
  );
}

function AppShell() {
  useToothChoreography();
  const { lenis } = useLenis();
  const [selectedTreatment, setSelectedTreatment] = useState<string>('');
  const [selectedDoctor, setSelectedDoctor] = useState<string>('');

  const scrollToSection = useCallback(
    (selector: string) => {
      if (lenis) {
        lenis.scrollTo(selector);
        return;
      }
      document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
    },
    [lenis],
  );

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-canvas text-ink-primary font-sans overflow-x-clip">
      <ToothCanvas />
      <Navbar />

      <main className="relative">
        <HeroSection />
        <AboutSection />
        <ServicesSection
          onBookTreatment={(treatmentName) => {
            setSelectedTreatment(treatmentName);
            scrollToSection('#book');
          }}
        />
        <TechnologySection />
        <ProcessSection onStartBooking={() => scrollToSection('#book')} />

        {/* Full-Width Pause Band: Results (Phase 4) */}
        <section
          id="results"
          className="relative z-20 bg-[#F5F7FF] min-h-[75vh] py-24 px-6 lg:px-14 flex items-center border-y border-[var(--border-subtle)]"
        >
          <div className="max-w-[1440px] mx-auto w-full">
            <p className="font-mono-tech text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              FULL-WIDTH PAUSE BAND · TOOTH FADED OUT
            </p>
            <h2 className="mt-4 font-display text-4xl lg:text-5xl font-bold tracking-tight text-[var(--ink-primary)]">
              Before &amp; After Smile Cases
            </h2>
            <p className="mt-3 max-w-xl text-base text-[var(--ink-secondary)]">
              Unobstructed full-width interactive slider space for porcelain veneers, laser
              whitening, and clear aligner transformations.
            </p>
          </div>
        </section>

        <AlternatingSection
          id="team"
          toothSide="left"
          indexLabel="05 / 06"
          laneTag="SPECIALISTS"
        >
          <AlternatingPlaceholderCard
            title="Specialists Roster"
            toothSide="left"
            surface="white"
            description="Specialist MDS prosthodontists, cosmetic dentists, micro-endodontists, and orthodontists collaborating under one calm roof."
          />
        </AlternatingSection>

        {/* Full-Width Dark Band: Patient Stories (Phase 4) */}
        <section
          id="stories"
          className="relative z-20 bg-[#0C1222] text-white min-h-[75vh] py-24 px-6 lg:px-14 flex items-center"
        >
          <div className="max-w-[1440px] mx-auto w-full">
            <p className="font-mono-tech text-[11px] tracking-[0.14em] uppercase text-[var(--dark-accent)]">
              DARK CONTRAST BAND · TOOTH FADED OUT
            </p>
            <h2 className="mt-4 font-display text-4xl lg:text-5xl font-bold tracking-tight text-white">
              Patient Stories
            </h2>
            <p className="mt-3 max-w-xl text-base text-white/70">
              Verified reflections from patients treated with guided implants, gentle root canal
              therapy, veneers, and clear aligners.
            </p>
          </div>
        </section>

        <AlternatingSection
          id="plans-faq"
          toothSide="right"
          indexLabel="06 / 06"
          laneTag="PLANS & FAQ"
        >
          <AlternatingPlaceholderCard
            title="Membership Plan & FAQs"
            toothSide="right"
            surface="ice"
            description="₹999/year Annual Preventive Care Plan with two cleanings, checkups, and 20% restorative savings alongside transparent clinic FAQs."
          />
        </AlternatingSection>

        {/* Full-Width Booking Rest Band (Phase 5) */}
        <section
          id="book"
          className="relative z-20 bg-[#F5F7FF] min-h-[75vh] py-24 px-6 lg:px-14 flex items-center border-t border-[var(--border-subtle)]"
        >
          <div className="max-w-[1440px] mx-auto w-full">
            <p className="font-mono-tech text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              BOOKING REST BAND · TOOTH FADED OUT
            </p>
            <h2 className="mt-4 font-display text-4xl lg:text-5xl font-bold tracking-tight text-[var(--ink-primary)]">
              Book Your Visit
            </h2>
            <p className="mt-3 max-w-xl text-base text-[var(--ink-secondary)]">
              Appointment booking form, clinic hours, and direct Sector 4 emergency contact details.
            </p>

            {(selectedTreatment || selectedDoctor) && (
              <div className="mt-6 inline-flex flex-wrap items-center gap-3 rounded-2xl bg-white border border-[var(--border-subtle)] px-4 py-3 text-sm text-[var(--ink-primary)]">
                {selectedTreatment && (
                  <span>
                    Pre-selected treatment:{' '}
                    <strong className="text-[var(--accent)]">{selectedTreatment}</strong>
                  </span>
                )}
                {selectedDoctor && (
                  <span>
                    Preferred specialist:{' '}
                    <strong className="text-[var(--accent)]">{selectedDoctor}</strong>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTreatment('');
                    setSelectedDoctor('');
                  }}
                  className="text-xs font-mono-tech uppercase text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  Clear
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer
        id="footer"
        className="relative z-20 bg-white border-t border-[var(--border-subtle)] py-10 px-6 lg:px-14"
      >
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4 text-sm text-[var(--ink-secondary)]">
          <span className="font-display font-semibold text-[var(--ink-primary)]">Alba Dental</span>
          <span>© 2026 Alba Dental. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}

export function App() {
  return (
    <LenisProvider>
      <AppShell />
    </LenisProvider>
  );
}

export default App;
