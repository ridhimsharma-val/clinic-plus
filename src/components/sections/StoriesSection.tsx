import { Quote, Star } from 'lucide-react';
import { PATIENT_REVIEWS } from '../../data/clinic';
import { PrintGrainOverlay } from '../ui/PrintGrainOverlay';

export function StoriesSection() {
  const handleCardPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
  };

  return (
    <section
      id="stories"
      className="relative z-20 overflow-hidden bg-[var(--dark-canvas)] text-white py-20 sm:py-24 lg:py-32 px-6 lg:px-14"
    >
      <PrintGrainOverlay />

      <div className="relative z-10 max-w-[1280px] mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="inline-flex items-center gap-2 bg-[var(--dark-surface)] border border-white/10 text-[var(--dark-accent)] text-xs font-medium px-3.5 py-1.5 rounded-full w-fit">
              Patient Stories
            </span>
            <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.8rem)] font-bold tracking-[-0.03em] leading-[1.08] mt-4 text-white">
              Trusted Across Thousands of Gentle Visits
            </h2>
          </div>

          <div className="bg-[var(--dark-surface)] border border-white/10 rounded-2xl px-5 py-3.5 flex items-center gap-4 w-fit shrink-0">
            <span className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
              4.9★
            </span>
            <div className="text-xs leading-snug text-white/70">
              <p className="font-medium text-white">Verified Patient Score</p>
              <p className="font-mono-tech text-[11px] text-[var(--dark-accent)] tabular-nums">
                640+ CLINIC REVIEWS
              </p>
            </div>
          </div>
        </div>

        {/* 6-col symmetric layout: 2 wide cards top row + 3 cards bottom row */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
          {PATIENT_REVIEWS.map((review, index) => {
            const spanClass = index < 2 ? 'md:col-span-3' : 'md:col-span-2';

            return (
              <article
                key={review.id}
                onPointerMove={handleCardPointerMove}
                className={`${spanClass} group relative bg-[var(--dark-surface)] border border-white/10 rounded-[24px] p-6 sm:p-7 flex flex-col justify-between`}
              >
                {/* 1px CSS-masked perimeter border glow tracking pointer coordinates */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[24px] p-px opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    background:
                      'radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(142,161,255,0.55), transparent 70%)',
                    WebkitMask:
                      'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                    mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                    WebkitMaskComposite: 'xor',
                    maskComposite: 'exclude',
                  }}
                />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className="inline-flex items-center gap-1"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: review.rating }).map((_, starIdx) => (
                        <Star
                          key={`${review.id}-star-${starIdx}`}
                          className="w-3.5 h-3.5 fill-[#8EA1FF] text-[#8EA1FF]"
                        />
                      ))}
                    </div>

                    <span className="font-mono-tech text-[10px] tracking-[0.12em] uppercase px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[var(--dark-accent)]">
                      {review.treatment}
                    </span>
                  </div>

                  <div className="mt-5 flex items-start gap-2.5">
                    <Quote
                      aria-hidden="true"
                      className="w-4 h-4 text-[var(--dark-accent)]/60 shrink-0 mt-1"
                    />
                    <p className="text-[15px] leading-[1.65] text-white/90">{review.quote}</p>
                  </div>
                </div>

                <div className="relative z-10 pt-5 mt-6 border-t border-white/10 flex items-center justify-between gap-3">
                  <p className="font-display text-sm font-semibold text-white">
                    {review.patientName}
                  </p>
                  <span className="font-mono-tech text-[11px] text-white/50 tabular-nums">
                    {review.dateLabel}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default StoriesSection;
