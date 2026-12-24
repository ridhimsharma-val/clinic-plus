import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ArrowUpRight, CheckCircle2, Clock, ShieldCheck, X } from 'lucide-react';
import type { DentalService } from '../../data/clinic';
import { useLenis } from '../../hooks/useLenisGsap';

export interface ServiceDetailModalProps {
  service: DentalService | null;
  onClose: () => void;
  onBookTreatment: (serviceTitle: string) => void;
}

function formatStartingPrice(raw: string): string {
  return raw.replace(/^from\s+/i, 'From ');
}

function getPrefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function ServiceDetailModal({
  service,
  onClose,
  onBookTreatment,
}: ServiceDetailModalProps) {
  const { lenis } = useLenis();
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousOverflowRef = useRef<string>('');
  const triggerElementRef = useRef<HTMLElement | null>(null);
  const skipFocusRestoreRef = useRef<boolean>(false);
  const isClosingRef = useRef<boolean>(false);

  const finishClose = useCallback(
    (afterClose?: () => void) => {
      document.body.style.overflow = previousOverflowRef.current;
      lenis?.start();

      if (!skipFocusRestoreRef.current) {
        triggerElementRef.current?.focus({ preventScroll: true });
      }

      isClosingRef.current = false;
      onClose();

      if (afterClose) {
        window.requestAnimationFrame(afterClose);
      }
    },
    [lenis, onClose],
  );

  const requestClose = useCallback(
    (afterClose?: () => void, skipFocusRestore = false) => {
      if (isClosingRef.current) {
        return;
      }
      isClosingRef.current = true;
      skipFocusRestoreRef.current = skipFocusRestore;

      const panel = panelRef.current;
      const backdrop = backdropRef.current;

      if (getPrefersReducedMotion() || !panel || !backdrop) {
        finishClose(afterClose);
        return;
      }

      const isMobile = window.innerWidth < 640;

      gsap.killTweensOf([panel, backdrop]);

      const tl = gsap.timeline({
        onComplete: () => finishClose(afterClose),
      });

      tl.to(
        panel,
        {
          x: isMobile ? 0 : '100%',
          y: isMobile ? '100%' : 0,
          duration: 0.24,
          ease: 'power2.in',
          force3D: true,
        },
        0,
      ).to(
        backdrop,
        {
          opacity: 0,
          duration: 0.22,
          ease: 'power2.in',
        },
        0,
      );
    },
    [finishClose],
  );

  useEffect(() => {
    if (!service) {
      return;
    }

    isClosingRef.current = false;
    skipFocusRestoreRef.current = false;
    triggerElementRef.current = document.activeElement as HTMLElement | null;
    previousOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        requestClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    closeButtonRef.current?.focus();

    let ctx: gsap.Context | null = null;

    if (!getPrefersReducedMotion() && panelRef.current && backdropRef.current) {
      const isMobile = window.innerWidth < 640;
      const panel = panelRef.current;
      const backdrop = backdropRef.current;

      ctx = gsap.context(() => {
        gsap.fromTo(
          backdrop,
          { opacity: 0 },
          { opacity: 1, duration: 0.28, ease: 'power2.out' },
        );

        gsap.fromTo(
          panel,
          {
            x: isMobile ? 0 : '100%',
            y: isMobile ? '100%' : 0,
          },
          {
            x: 0,
            y: 0,
            duration: 0.36,
            ease: 'power3.out',
            force3D: true,
          },
        );

        const items = panel.querySelectorAll<HTMLElement>('[data-drawer-item]');
        if (items.length > 0) {
          gsap.fromTo(
            items,
            { opacity: 0, y: 10 },
            {
              opacity: 1,
              y: 0,
              duration: 0.26,
              stagger: 0.04,
              delay: 0.1,
              ease: 'power2.out',
            },
          );
        }
      }, panelRef);
    }

    return () => {
      ctx?.revert();
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflowRef.current;
      lenis?.start();
    };
  }, [service, lenis, requestClose]);

  if (!service || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      ref={backdropRef}
      className="fixed inset-0 z-[80] bg-[#0E1525]/40 backdrop-blur-[3px] flex justify-end sm:items-stretch items-end"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          requestClose();
        }
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-modal-title"
        className="w-full max-w-[520px] h-full sm:rounded-l-[28px] bg-white border-l border-[var(--border-subtle)] shadow-2xl overflow-y-auto p-6 sm:p-9 max-sm:h-[88vh] max-sm:rounded-t-[28px] max-sm:border-l-0 max-sm:border-t will-change-transform"
      >
        <div data-drawer-item className="flex items-start justify-between gap-4">
          <div>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] tabular-nums">
              {service.index}/ · TREATMENT GUIDE
            </span>
            <h3
              id="service-modal-title"
              className="mt-1.5 font-display text-2xl lg:text-3xl font-bold tracking-tight text-[var(--ink-primary)]"
            >
              {service.title}
            </h3>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close treatment details"
            onClick={() => requestClose()}
            className="w-10 h-10 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-ice)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--accent-soft)] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div data-drawer-item className="mt-4 flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-ice)] border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{service.duration}</span>
          </span>
          <span className="inline-flex items-center rounded-full bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-hover)] tabular-nums">
            {formatStartingPrice(service.startingPrice)}
          </span>
        </div>

        <p data-drawer-item className="mt-5 text-[15px] leading-[1.65] text-[var(--ink-secondary)]">
          {service.summary}
        </p>

        <div data-drawer-item className="mt-6">
          <h4 className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            Procedure Steps
          </h4>
          <ol className="mt-3 space-y-2.5">
            {service.procedureSteps.map((step, idx) => (
              <li
                key={step}
                className="flex items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[#F8F9FF] px-4 py-3"
              >
                <span className="font-mono-tech text-xs font-medium text-[var(--accent)] tabular-nums mt-0.5 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-sm leading-relaxed text-[var(--ink-primary)]">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div
          data-drawer-item
          className="mt-6 bg-[var(--bg-ice)] border border-[var(--border-subtle)] rounded-2xl p-4 flex items-start gap-3"
        >
          <div className="w-8 h-8 rounded-xl bg-white text-[var(--accent)] flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-primary)]">
              Comfort &amp; Painless Protocol
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {service.comfortNote}
            </p>
          </div>
        </div>

        <div data-drawer-item className="mt-6">
          <h4 className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            Key Benefits
          </h4>
          <ul className="mt-3 space-y-2">
            {service.benefits.map((benefit) => (
              <li
                key={benefit}
                className="flex items-start gap-2.5 text-sm text-[var(--ink-secondary)]"
              >
                <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          data-drawer-item
          className="mt-8 pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4"
        >
          <button
            type="button"
            onClick={() => requestClose()}
            className="text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] px-4 py-2.5 rounded-full border border-[var(--border-subtle)] hover:bg-[var(--bg-ice)] transition-colors cursor-pointer"
          >
            Close
          </button>

          <button
            type="button"
            onClick={() => {
              const title = service.title;
              requestClose(() => onBookTreatment(title), true);
            }}
            className="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-full px-6 py-3 text-sm font-medium inline-flex items-center gap-2 transition-colors active:scale-[0.985] cursor-pointer"
          >
            <span>Book This Treatment</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default ServiceDetailModal;
