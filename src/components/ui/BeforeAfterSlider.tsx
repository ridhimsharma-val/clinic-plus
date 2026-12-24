import { useCallback, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MoveHorizontal, Sparkles } from 'lucide-react';

export interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
  simulateComparison?: boolean;
  initialPosition?: number;
}

function clampPercentage(value: number): number {
  return Math.min(100, Math.max(0, value));
}

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeAlt,
  afterAlt,
  simulateComparison = false,
  initialPosition = 50,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState<number>(clampPercentage(initialPosition));
  const [isDragging, setIsDragging] = useState(false);
  const [beforeFailed, setBeforeFailed] = useState(false);
  const [afterFailed, setAfterFailed] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const shouldGradeBefore = simulateComparison || beforeSrc === afterSrc;

  const updateFromClientX = useCallback((clientX: number) => {
    const container = containerRef.current;
    if (!container) {
      return;
    }
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0) {
      return;
    }
    const nextPercent = ((clientX - rect.left) / rect.width) * 100;
    setPosition(clampPercentage(nextPercent));
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) {
      return;
    }
    updateFromClientX(event.clientX);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) {
      return;
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setIsDragging(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 15 : 5;
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        setPosition((prev) => clampPercentage(prev - step));
        break;
      case 'ArrowRight':
        event.preventDefault();
        setPosition((prev) => clampPercentage(prev + step));
        break;
      case 'Home':
        event.preventDefault();
        setPosition(0);
        break;
      case 'End':
        event.preventDefault();
        setPosition(100);
        break;
      default:
        break;
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] select-none touch-pan-y cursor-ew-resize"
    >
      {/* Base Layer: AFTER */}
      {afterFailed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#F5F7FF] to-[#E4E9FF] p-6 text-center">
          <div className="w-11 h-11 rounded-2xl bg-white text-[var(--accent)] flex items-center justify-center shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <p className="mt-3 font-display text-sm font-semibold text-[var(--ink-primary)]">
            After Smile Outcome
          </p>
        </div>
      ) : (
        <img
          src={afterSrc}
          alt={afterAlt}
          draggable={false}
          onError={() => setAfterFailed(true)}
          onLoad={() => ScrollTrigger.refresh()}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
      )}

      {/* Clipped Top Layer: BEFORE */}
      <div
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        className="absolute inset-0 pointer-events-none"
      >
        {beforeFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#ECEFFE] to-[#DDE4FF] p-6 text-center">
            <div className="w-11 h-11 rounded-2xl bg-white text-[var(--ink-secondary)] flex items-center justify-center shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <p className="mt-3 font-display text-sm font-semibold text-[var(--ink-primary)]">
              Before Assessment
            </p>
          </div>
        ) : (
          <img
            src={beforeSrc}
            alt={beforeAlt}
            draggable={false}
            onError={() => setBeforeFailed(true)}
            onLoad={() => ScrollTrigger.refresh()}
            className={`w-full h-full object-cover ${
              shouldGradeBefore
                ? 'saturate-[0.72] brightness-[0.94] sepia-[0.22] contrast-[0.95]'
                : ''
            }`}
          />
        )}
      </div>

      {/* Corner Badges */}
      <span className="pointer-events-none absolute top-4 left-4 z-10 font-mono-tech text-[10px] tracking-[0.14em] uppercase px-3 py-1 rounded-full bg-white/85 backdrop-blur-md text-[var(--ink-primary)] border border-[var(--border-subtle)]">
        BEFORE
      </span>
      <span className="pointer-events-none absolute top-4 right-4 z-10 font-mono-tech text-[10px] tracking-[0.14em] uppercase px-3 py-1 rounded-full bg-white/85 backdrop-blur-md text-[var(--ink-primary)] border border-[var(--border-subtle)]">
        AFTER
      </span>

      {/* Divider Rule + Accessible Slider Handle */}
      <div
        style={{ left: `${position}%` }}
        className="absolute inset-y-0 z-20 -translate-x-1/2 flex items-center justify-center touch-none pointer-events-none"
      >
        <div className="w-[2px] h-full bg-white shadow-[0_0_12px_rgba(14,21,37,0.28)]" />
        <div
          role="slider"
          tabIndex={0}
          aria-label="Before and after smile comparison"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(position)}
          onKeyDown={handleKeyDown}
          onPointerDown={(event) => {
            event.stopPropagation();
            containerRef.current?.setPointerCapture(event.pointerId);
            setIsDragging(true);
          }}
          className="pointer-events-auto touch-none absolute w-11 h-11 rounded-full bg-white border-2 border-[var(--accent)] shadow-[0_6px_20px_rgba(14,21,37,0.22)] flex items-center justify-center text-[var(--accent)] cursor-ew-resize focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <MoveHorizontal className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

export default BeforeAfterSlider;
