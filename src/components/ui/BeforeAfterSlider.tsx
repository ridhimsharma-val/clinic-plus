import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MoveHorizontal, Sparkles } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
  simulateComparison?: boolean;
  initialPosition?: number;
  inspectEnabled?: boolean;
  enableAutoHint?: boolean;
  onAutoHintPlayed?: () => void;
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
  inspectEnabled = false,
  enableAutoHint = false,
  onAutoHintPlayed,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState<number>(clampPercentage(initialPosition));
  const [isDragging, setIsDragging] = useState(false);
  const [beforeFailed, setBeforeFailed] = useState(false);
  const [afterFailed, setAfterFailed] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const hintTlRef = useRef<gsap.core.Timeline | null>(null);
  const userInteractedRef = useRef(false);
  const onAutoHintPlayedRef = useRef(onAutoHintPlayed);
  useEffect(() => {
    onAutoHintPlayedRef.current = onAutoHintPlayed;
  }, [onAutoHintPlayed]);

  const shouldGradeBefore = simulateComparison || beforeSrc === afterSrc;

  const cancelAutoHint = useCallback(() => {
    userInteractedRef.current = true;
    if (hintTlRef.current) {
      hintTlRef.current.kill();
      hintTlRef.current = null;
      onAutoHintPlayedRef.current?.();
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !enableAutoHint) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return;
    }

    const st = ScrollTrigger.create({
      trigger: container,
      start: 'top 70%',
      once: true,
      onEnter: () => {
        if (userInteractedRef.current) {
          return;
        }
        const proxy = { val: clampPercentage(initialPosition) };
        const tl = gsap.timeline({
          onComplete: () => {
            hintTlRef.current = null;
            onAutoHintPlayedRef.current?.();
          },
        });
        tl.to(proxy, {
          val: 38,
          duration: 0.65,
          ease: 'power2.inOut',
          onUpdate: () => setPosition(proxy.val),
        }).to(proxy, {
          val: 50,
          duration: 0.65,
          ease: 'power2.inOut',
          onUpdate: () => setPosition(proxy.val),
        });
        hintTlRef.current = tl;
      },
    });

    return () => {
      st.kill();
      if (hintTlRef.current) {
        hintTlRef.current.kill();
        hintTlRef.current = null;
      }
    };
  }, [enableAutoHint, initialPosition]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || inspectEnabled) {
      return;
    }
    container.style.setProperty('--ox', '50%');
    container.style.setProperty('--oy', '50%');
  }, [inspectEnabled]);

  const updateOriginFromPointer = useCallback((clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) {
      return;
    }
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    const ox = clampPercentage(((clientX - rect.left) / rect.width) * 100);
    const oy = clampPercentage(((clientY - rect.top) / rect.height) * 100);
    container.style.setProperty('--ox', `${ox.toFixed(2)}%`);
    container.style.setProperty('--oy', `${oy.toFixed(2)}%`);
  }, []);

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
    cancelAutoHint();
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    updateFromClientX(event.clientX);
    if (inspectEnabled && event.pointerType === 'mouse') {
      updateOriginFromPointer(event.clientX, event.clientY);
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (inspectEnabled && event.pointerType === 'mouse') {
      updateOriginFromPointer(event.clientX, event.clientY);
    }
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

  const handlePointerLeave = () => {
    if (inspectEnabled && containerRef.current) {
      containerRef.current.style.setProperty('--ox', '50%');
      containerRef.current.style.setProperty('--oy', '50%');
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 15 : 5;
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        cancelAutoHint();
        setPosition((prev) => clampPercentage(prev - step));
        break;
      case 'ArrowRight':
        event.preventDefault();
        cancelAutoHint();
        setPosition((prev) => clampPercentage(prev + step));
        break;
      case 'Home':
        event.preventDefault();
        cancelAutoHint();
        setPosition(0);
        break;
      case 'End':
        event.preventDefault();
        cancelAutoHint();
        setPosition(100);
        break;
      default:
        break;
    }
  };

  const zoomStyle: React.CSSProperties = {
    transform: inspectEnabled ? 'scale(1.5)' : 'scale(1)',
    transformOrigin: 'var(--ox, 50%) var(--oy, 50%)',
    transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] select-none touch-pan-y cursor-ew-resize"
    >
      {/* Base Layer: AFTER */}
      {afterFailed ? (
        <div
          style={zoomStyle}
          className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#F5F7FF] to-[#E4E9FF] p-6 text-center pointer-events-none"
        >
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
          style={zoomStyle}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none will-change-transform"
        />
      )}

      {/* Clipped Top Layer: BEFORE (unscaled clip-path aligns strictly with divider rule) */}
      <div
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        className="absolute inset-0 pointer-events-none"
      >
        {beforeFailed ? (
          <div
            style={zoomStyle}
            className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#ECEFFE] to-[#DDE4FF] p-6 text-center"
          >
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
            style={zoomStyle}
            className={`w-full h-full object-cover will-change-transform ${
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
            cancelAutoHint();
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
