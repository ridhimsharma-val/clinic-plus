import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useLenis } from '../../hooks/useLenisGsap';

interface NavLinkItem {
  label: string;
  href: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { label: 'Services', href: '#services' },
  { label: 'Technology', href: '#technology' },
  { label: 'Results', href: '#results' },
  { label: 'Doctors', href: '#team' },
  { label: 'FAQs', href: '#plans-faq' },
];

const OBSERVED_SECTION_IDS = [
  'hero',
  'services',
  'technology',
  'results',
  'team',
  'plans-faq',
  'book',
] as const;

export function Navbar() {
  const { scrollTo } = useLenis();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string | null>(null);

  const progressTrackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  // Scroll glass state + zero-rerender 2px progress hairline via rAF
  useEffect(() => {
    let rafId = 0;

    const updateScrollUi = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled(y > 40);

      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const progress = Math.min(1, Math.max(0, y / maxScroll));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      if (progressTrackRef.current) {
        progressTrackRef.current.style.opacity = y < 20 ? '0' : '1';
      }
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollUi);
      }
    };

    updateScrollUi();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  // Observe visible section for active nav pill
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    const navHrefSet = new Set(NAV_LINKS.map((item) => item.href));

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const href = `#${entry.target.id}`;
            if (navHrefSet.has(href)) {
              setActiveHref(href);
            } else {
              // Clear active state on #hero or #book
              setActiveHref(null);
            }
          }
        }
      },
      { rootMargin: '-38% 0px -52% 0px', threshold: 0 },
    );

    OBSERVED_SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  const syncIndicator = useCallback(() => {
    const indicator = indicatorRef.current;
    if (!indicator) {
      return;
    }

    if (!activeHref) {
      indicator.style.opacity = '0';
      return;
    }

    const linkEl = linkRefs.current[activeHref];
    if (!linkEl) {
      indicator.style.opacity = '0';
      return;
    }

    indicator.style.width = `${linkEl.offsetWidth}px`;
    indicator.style.transform = `translateX(${linkEl.offsetLeft}px) translateY(-50%)`;
    indicator.style.opacity = '1';
  }, [activeHref]);

  useEffect(() => {
    syncIndicator();
    window.addEventListener('resize', syncIndicator, { passive: true });
    return () => {
      window.removeEventListener('resize', syncIndicator);
    };
  }, [syncIndicator]);

  const handleNavigate = (href: string) => {
    setMobileOpen(false);
    scrollTo(href);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'bg-white/80 backdrop-blur-xl border-b border-[var(--border-subtle)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="max-w-[1440px] mx-auto px-6 lg:px-14 h-20 flex items-center justify-between gap-6"
      >
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleNavigate('#hero');
          }}
          className="inline-flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-lg py-1"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M7.5 3.5C5.1 3.5 3.5 5.4 3.5 8.1c0 2.1.8 4 1.6 6 .7 1.7 1.3 3.5 1.6 5.5.2 1.1.9 1.9 1.8 1.9.8 0 1.4-.7 1.7-1.9.3-1.3.9-3.1 1.8-3.1s1.5 1.8 1.8 3.1c.3 1.2.9 1.9 1.7 1.9.9 0 1.6-.8 1.8-1.9.3-2 .9-3.8 1.6-5.5.8-2 1.6-3.9 1.6-6 0-2.7-1.6-4.6-4-4.6-1.4 0-2.5.5-3.4 1.2-.7.5-1.5.5-2.2 0-.9-.7-2-1.2-3.4-1.2Z"
              stroke="#5B73F5"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-display font-bold text-[19px] tracking-[-0.025em] text-[#0E1525]">
            Alba Dental
          </span>
        </a>

        {/* Desktop Links with Sliding Active Pill */}
        <div className="relative hidden lg:flex items-center gap-1">
          <span
            ref={indicatorRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-1/2 h-8 rounded-full bg-[var(--accent-soft)] opacity-0 transition-[transform,width,opacity] duration-300 ease-out will-change-transform"
          />

          {NAV_LINKS.map((item) => {
            const isActive = activeHref === item.href;

            return (
              <a
                key={item.href}
                ref={(el) => {
                  linkRefs.current[item.href] = el;
                }}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate(item.href);
                }}
                className={`relative z-10 px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'text-[var(--accent-hover)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <a
            href="#book"
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('#book');
            }}
            className="hidden lg:inline-flex items-center gap-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors active:scale-[0.985] whitespace-nowrap"
          >
            <span>Book Appointment</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[var(--border-subtle)] bg-white/80 text-[var(--ink-primary)] hover:bg-[var(--bg-ice)] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* 2px Scroll Progress Hairline */}
      <div
        ref={progressTrackRef}
        aria-hidden="true"
        className="h-[2px] w-full absolute bottom-0 left-0 right-0 pointer-events-none opacity-0 transition-opacity duration-200"
      >
        <div
          ref={progressBarRef}
          className="h-full bg-[var(--accent)] origin-left scale-x-0 will-change-transform"
        />
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-white/95 backdrop-blur-xl border-b border-[var(--border-subtle)] px-6 pb-6 pt-2">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate(item.href);
                }}
                className="py-3 text-base font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border-b border-[var(--border-subtle)]/60 last:border-b-0 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="mt-4">
            <a
              href="#book"
              onClick={(e) => {
                e.preventDefault();
                handleNavigate('#book');
              }}
              className="w-full justify-center bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium px-5 py-3 rounded-full inline-flex items-center gap-1.5 transition-colors active:scale-[0.985]"
            >
              <span>Book Appointment</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
