import { useCallback, useEffect, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Footer } from './components/layout/Footer';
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
import { LenisProvider, useLenis } from './hooks/useLenisGsap';
import { useToothChoreography } from './hooks/useToothChoreography';

function AppShell() {
  useToothChoreography();
  const { lenis } = useLenis();
  const [selectedTreatment, setSelectedTreatment] = useState<string>('');
  const [selectedDoctor, setSelectedDoctor] = useState<string>('');
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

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
        <HeroSection
          onHoldSlot={() => {
            setSelectedTreatment('General Checkup / Consultation');
            scrollToSection('#book');
          }}
        />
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
        <ResultsSection
          onBookTreatment={(treatmentName) => {
            setSelectedTreatment(treatmentName);
            scrollToSection('#book');
          }}
        />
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
