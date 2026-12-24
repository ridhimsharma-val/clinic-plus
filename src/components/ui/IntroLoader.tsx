import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export interface IntroLoaderProps {
  onComplete: () => void;
}

const INTRO_STORAGE_KEY = 'alba_intro_seen';

function markIntroSeen(): void {
  try {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
}

export function IntroLoader({ onComplete }: IntroLoaderProps) {
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const wordmarkRef = useRef<HTMLSpanElement | null>(null);
  const finishedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const finishOnce = () => {
      if (finishedRef.current) {
        return;
      }
      finishedRef.current = true;
      markIntroSeen();
      onCompleteRef.current();
    };

    const safetyTimer = window.setTimeout(finishOnce, 1400);

    const curtainEl = curtainRef.current;
    const pathEl = pathRef.current;
    const wordmarkEl = wordmarkRef.current;

    if (!curtainEl || !pathEl || !wordmarkEl) {
      finishOnce();
      return () => window.clearTimeout(safetyTimer);
    }

    const totalLen = pathEl.getTotalLength();

    const ctx = gsap.context(() => {
      gsap.set(pathEl, {
        strokeDasharray: totalLen,
        strokeDashoffset: totalLen,
      });
      gsap.set(wordmarkEl, { opacity: 0, y: 6 });

      const tl = gsap.timeline({
        onComplete: () => {
          window.clearTimeout(safetyTimer);
          finishOnce();
        },
      });

      tl.to(pathEl, {
        strokeDashoffset: 0,
        duration: 0.42,
        ease: 'power2.out',
      })
        .to(
          wordmarkEl,
          {
            opacity: 1,
            y: 0,
            duration: 0.24,
            ease: 'power2.out',
          },
          '-=0.14',
        )
        .to(
          curtainEl,
          {
            yPercent: -100,
            duration: 0.42,
            ease: 'power3.inOut',
            force3D: true,
          },
          '+=0.18',
        );
    }, curtainEl);

    return () => {
      window.clearTimeout(safetyTimer);
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={curtainRef}
      role="status"
      aria-label="Loading Alba Dental"
      className="fixed inset-0 z-[100] bg-white flex items-center justify-center will-change-transform"
    >
      <div className="flex flex-col items-center gap-3.5">
        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            ref={pathRef}
            d="M7.5 3.5C5.1 3.5 3.5 5.4 3.5 8.1c0 2.1.8 4 1.6 6 .7 1.7 1.3 3.5 1.6 5.5.2 1.1.9 1.9 1.8 1.9.8 0 1.4-.7 1.7-1.9.3-1.3.9-3.1 1.8-3.1s1.5 1.8 1.8 3.1c.3 1.2.9 1.9 1.7 1.9.9 0 1.6-.8 1.8-1.9.3-2 .9-3.8 1.6-5.5.8-2 1.6-3.9 1.6-6 0-2.7-1.6-4.6-4-4.6-1.4 0-2.5.5-3.4 1.2-.7.5-1.5.5-2.2 0-.9-.7-2-1.2-3.4-1.2Z"
            stroke="#5B73F5"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <span
          ref={wordmarkRef}
          className="font-display font-bold text-[22px] tracking-[-0.025em] text-[var(--ink-primary)]"
        >
          Alba Dental
        </span>
      </div>
    </div>
  );
}

export default IntroLoader;
