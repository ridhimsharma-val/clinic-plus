import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ArrowUpRight, Check, Clock, ShieldCheck, X } from 'lucide-react';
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

export function ServiceDetailModal({
  service,
  onClose,
  onBookTreatment,
}: ServiceDetailModalProps) {
  const { lenis } = useLenis();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousOverflowRef = useRef<string>('');

  useEffect(() => {
    if (!service) {
      return;
    }

    previousOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    closeButtonRef.current?.focus();

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let ctx: gsap.Context | null = null;
    if (!prefersReducedMotion && dialogRef.current) {
      ctx = gsap.context(() => {
        gsap.fromTo(
          dialogRef.current,
          { scale: 0.96, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.25, ease: 'power2.out' },
        );
      });
    }

    return () => {
      ctx?.revert();
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflowRef.current;
      lenis?.start();
    };
  }, [service, onClose, lenis]);

  if (!service || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[80] bg-[#0E1525]/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-modal-title"
        className="max-w-2xl w-full max-h-[88vh] overflow-y-auto bg-white rounded-[28px] shadow-2xl p-6 lg:p-9 border border-[var(--border-subtle)]"
      >
        <div className="flex items-start justify-between gap-4">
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
            onClick={onClose}
            className="w-10 h-10 rounded-full border border-[var(--border-subtle)] bg-[#F5F7FF] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--accent-soft)] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FF] border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{service.duration}</span>
          </span>
          <span className="inline-flex items-center rounded-full bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-hover)] tabular-nums">
            {formatStartingPrice(service.startingPrice)}
          </span>
        </div>

        <p className="mt-5 text-[15px] leading-[1.65] text-[var(--ink-secondary)]">
          {service.summary}
        </p>

        <div className="mt-6">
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

        <div className="mt-6 bg-[#F5F7FF] rounded-2xl p-4 border border-[var(--border-subtle)] flex items-start gap-3">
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

        <div className="mt-6">
          <h4 className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            Key Benefits
          </h4>
          <ul className="mt-3 space-y-2">
            {service.benefits.map((benefit) => (
              <li
                key={benefit}
                className="flex items-start gap-2.5 text-sm text-[var(--ink-secondary)]"
              >
                <Check className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-[var(--ink-muted)]">
            Itemised written estimate provided after 3D scan consultation.
          </p>

          <button
            type="button"
            onClick={() => {
              const title = service.title;
              document.body.style.overflow = previousOverflowRef.current;
              lenis?.start();
              onClose();
              window.requestAnimationFrame(() => {
                onBookTreatment(title);
              });
            }}
            className="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium px-6 py-3 rounded-full inline-flex items-center gap-1.5 transition-colors active:scale-[0.985] cursor-pointer"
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
