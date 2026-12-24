import { useCallback, useEffect, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Footer } from './components/layout/Footer';
import { GlideTrack } from './components/layout/GlideTrack';
import { MobileQuickBar } from './components/layout/MobileQuickBar';
import { Navbar } from './components/layout/Navbar';
import { AboutSection } from './components/sections/AboutSection';
import { BookingSection } from './components/sections/BookingSection';
import { HeroSection } from './components/sections/HeroSection';
import { PlansFaqSection } from './components/sections/PlansFaqSection';
import { ProcessSection } from './components/sections/ProcessSection';
import { ResultsSection } from './components/sections/ResultsSection';
import { ServicesSection } from './components/sections/ServicesSection';
import { StoriesSection } from './components/sections/StoriesSection';
import { TeamSection } from './components/sections/TeamSection';
import { TechnologySection } from './components/sections/TechnologySection';
import { ToothCanvas } from './components/three/ToothCanvas';
import { IntroLoader } from './components/ui/IntroLoader';
import { LenisProvider, useLenis } from './hooks/useLenisGsap';
import { useToothChoreography } from './hooks/useToothChoreography';

const GLIDE_SEGMENT_A = ['about', 'services', 'technology', 'process'] as const;
const GLIDE_SEGMENT_B = ['team', 'plans-faq'] as const;

function AppShell() {
  useToothChoreography();
  const { lenis } = useLenis();
  const [selectedTreatment, setSelectedTreatment] = useState<string>('');
  const [selectedDoctor, setSelectedDoctor] = useState<string>('');
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      return false;
    }
    try {
      return window.sessionStorage.getItem('alba_intro_seen') !== '1';
    } catch {
      return false;
    }
  });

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
      {showIntro && <IntroLoader onComplete={() => setShowIntro(false)} />}
      <ToothCanvas />
      <Navbar />

      <main className="relative">
        <HeroSection
          introComplete={!showIntro}
          onHoldSlot={() => {
            setSelectedTreatment('General Checkup / Consultation');
            scrollToSection('#book');
          }}
        />
        <div className="relative">
          <GlideTrack sectionIds={GLIDE_SEGMENT_A} />
          <AboutSection />
          <ServicesSection
            onBookTreatment={(treatmentName) => {
              setSelectedTreatment(treatmentName);
              scrollToSection('#book');
            }}
            onDrawerOpenChange={setIsDrawerOpen}
          />
          <TechnologySection />
          <ProcessSection onStartBooking={() => scrollToSection('#book')} />
        </div>

        <ResultsSection
          onBookTreatment={(treatmentName) => {
            setSelectedTreatment(treatmentName);
            scrollToSection('#book');
          }}
        />

        <div className="relative">
          <GlideTrack sectionIds={GLIDE_SEGMENT_B} />
          <TeamSection
            onBookDoctor={(doctorName) => {
              setSelectedDoctor(doctorName);
              scrollToSection('#book');
            }}
          />
          <StoriesSection />
          <PlansFaqSection
            onEnquirePlan={(planName) => {
              setSelectedTreatment(planName);
              scrollToSection('#book');
            }}
          />
        </div>
        <BookingSection
          selectedTreatment={selectedTreatment}
          selectedDoctor={selectedDoctor}
          onClearPreselect={() => {
            setSelectedTreatment('');
            setSelectedDoctor('');
          }}
        />
      </main>

      <Footer onNavigate={scrollToSection} />
      <MobileQuickBar
        isDrawerOpen={isDrawerOpen}
        onBookVisit={() => scrollToSection('#book')}
      />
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
