import { useEffect, useState } from 'react';
import { ArrowUpRight, Phone } from 'lucide-react';
import { CLINIC_PROFILE } from '../../data/clinic';

export interface MobileQuickBarProps {
  onBookVisit: () => void;
  isDrawerOpen?: boolean;
}

export function MobileQuickBar({ onBookVisit, isDrawerOpen = false }: MobileQuickBarProps) {
  const [pastHero, setPastHero] = useState(false);
  const [nearBottomBand, setNearBottomBand] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setPastHero(window.scrollY > 360);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    const visibleTargets = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleTargets.add(entry.target.id);
          } else {
            visibleTargets.delete(entry.target.id);
          }
        }
        setNearBottomBand(visibleTargets.size > 0);
      },
      { threshold: 0.05 },
    );

    ['book', 'footer'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  const isVisible = pastHero && !nearBottomBand && !isDrawerOpen;

  return (
    <div
      aria-hidden={!isVisible}
      className={`lg:hidden fixed bottom-4 left-4 right-4 z-40 max-w-md mx-auto bg-white/92 backdrop-blur-xl border border-[var(--border-subtle)] shadow-[0_14px_34px_-12px_rgba(14,21,37,0.18)] rounded-full p-1.5 flex items-center gap-1.5 transition-all duration-300 mb-[env(safe-area-inset-bottom)] ${
        isVisible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <a
        href={`tel:${CLINIC_PROFILE.phone.replace(/[^+\d]/g, '')}`}
        tabIndex={isVisible ? 0 : -1}
        className="flex-1 py-2.5 px-4 rounded-full text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-ice)] inline-flex items-center justify-center gap-1.5 transition-colors"
      >
        <Phone className="w-4 h-4 text-[var(--accent)] shrink-0" />
        <span>Call</span>
      </a>

      <button
        type="button"
        tabIndex={isVisible ? 0 : -1}
        onClick={onBookVisit}
        className="flex-[1.35] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-full py-2.5 px-4 text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors active:scale-[0.98] cursor-pointer"
      >
        <span>Book Visit</span>
        <ArrowUpRight className="w-4 h-4 shrink-0" />
      </button>
    </div>
  );
}

export default MobileQuickBar;
