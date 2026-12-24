import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setToothStageTargets } from '../../three/toothState';

gsap.registerPlugin(ScrollTrigger);

const DESKTOP_QUERY = '(min-width: 1024px)';

function subscribeDesktop(callback: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mq = window.matchMedia(DESKTOP_QUERY);
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

function getDesktopSnapshot(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function getDesktopServerSnapshot(): boolean {
  return false;
}

export function ToothCanvas() {
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  );

  const glowRef = useRef<HTMLDivElement | null>(null);
  const assemblyRef = useRef<HTMLDivElement | null>(null);
  const crownParallaxRef = useRef<HTMLDivElement | null>(null);
  const crownBobRef = useRef<HTMLDivElement | null>(null);
  const implantScrollRef = useRef<HTMLDivElement | null>(null);
  const implantParallaxRef = useRef<HTMLDivElement | null>(null);
  const implantBobRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);

  const [crownError, setCrownError] = useState(false);
  const [implantError, setImplantError] = useState(false);

  useEffect(() => {
    if (!isDesktop) {
      setToothStageTargets(null);
      return;
    }

    const assemblyEl = assemblyRef.current;
    const glowEl = glowRef.current;
    const implantEl = implantScrollRef.current;
    const shadowEl = shadowRef.current;

    if (!assemblyEl || !glowEl || !implantEl || !shadowEl) {
      return;
    }

    setToothStageTargets({
      assemblyEl,
      glowEl,
      implantEl,
      shadowEl,
    });

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const hasFinePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;

    let ctx: gsap.Context | null = null;
    let cleanupParallax: (() => void) | null = null;

    if (!prefersReducedMotion) {
      ctx = gsap.context(() => {
        if (crownBobRef.current) {
          gsap.fromTo(
            crownBobRef.current,
            { y: -7 },
            {
              y: 7,
              duration: 2.8,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: -1,
            },
          );
        }

        if (implantBobRef.current) {
          gsap.fromTo(
            implantBobRef.current,
            { y: -5 },
            {
              y: 5,
              duration: 2.8,
              delay: 0.45,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: -1,
            },
          );
        }
      });

      // Subtle desktop Hero pointer depth parallax on dedicated middle layers
      if (hasFinePointer && crownParallaxRef.current && implantParallaxRef.current) {
        const crownLayer = crownParallaxRef.current;
        const implantLayer = implantParallaxRef.current;

        const crownX = gsap.quickTo(crownLayer, 'x', { duration: 0.9, ease: 'power2.out' });
        const crownY = gsap.quickTo(crownLayer, 'y', { duration: 0.9, ease: 'power2.out' });
        const crownRotY = gsap.quickTo(crownLayer, 'rotateY', {
          duration: 0.9,
          ease: 'power2.out',
        });
        const crownRotX = gsap.quickTo(crownLayer, 'rotateX', {
          duration: 0.9,
          ease: 'power2.out',
        });

        const implantX = gsap.quickTo(implantLayer, 'x', { duration: 0.9, ease: 'power2.out' });
        const implantY = gsap.quickTo(implantLayer, 'y', { duration: 0.9, ease: 'power2.out' });
        const implantRotY = gsap.quickTo(implantLayer, 'rotateY', {
          duration: 0.9,
          ease: 'power2.out',
        });

        const resetParallax = () => {
          crownX(0);
          crownY(0);
          crownRotY(0);
          crownRotX(0);
          implantX(0);
          implantY(0);
          implantRotY(0);
        };

        const handlePointerMove = (event: PointerEvent) => {
          if (window.scrollY >= window.innerHeight * 0.82) {
            resetParallax();
            return;
          }
          const nx = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
          const ny = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;

          crownX(nx * 12);
          crownY(ny * 8);
          crownRotY(nx * 3.5);
          crownRotX(-ny * 2.5);

          implantX(nx * 6);
          implantY(ny * 4.5);
          implantRotY(nx * 2);
        };

        const handleScrollReset = () => {
          if (window.scrollY >= window.innerHeight * 0.82) {
            resetParallax();
          }
        };

        window.addEventListener('pointermove', handlePointerMove, { passive: true });
        window.addEventListener('scroll', handleScrollReset, { passive: true });
        document.addEventListener('pointerleave', resetParallax);

        cleanupParallax = () => {
          window.removeEventListener('pointermove', handlePointerMove);
          window.removeEventListener('scroll', handleScrollReset);
          document.removeEventListener('pointerleave', resetParallax);
        };
      }
    }

    return () => {
      cleanupParallax?.();
      ctx?.revert();
      setToothStageTargets(null);
    };
  }, [isDesktop]);

  if (!isDesktop) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none hidden lg:block overflow-hidden"
    >
      {/* Flat ambient halo kept outside preserve-3d so tilted crown never intersects glow plane */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          ref={glowRef}
          className="w-[clamp(480px,40vw,700px)] h-[clamp(480px,40vw,700px)] rounded-full bg-[radial-gradient(circle,rgba(91,115,245,0.14)_0%,rgba(190,205,255,0.08)_44%,transparent_72%)] blur-2xl will-change-transform"
        />
      </div>

      {/* Center anchor stage: crown wrapper is centered directly at (50%, 50%) with zero layout height from implant */}
      <div className="relative z-10 w-full h-full flex items-center justify-center [perspective:1100px] [transform-style:preserve-3d]">
        <div
          ref={assemblyRef}
          className="relative w-[clamp(290px,25vw,410px)] [transform-style:preserve-3d] will-change-transform"
        >
          {/* Photorealistic Porcelain Crown: ScrollTrigger outer -> Parallax middle -> Idle bob inner */}
          <div
            ref={crownParallaxRef}
            className="w-full [transform-style:preserve-3d] will-change-transform"
          >
            <div ref={crownBobRef} className="w-full will-change-transform">
              {!crownError && (
                <img
                  src="/images/tooth-crown.png"
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  onLoad={() => ScrollTrigger.refresh()}
                  onError={() => setCrownError(true)}
                  className="w-full h-auto object-contain select-none saturate-[0.80] contrast-[1.04] brightness-[0.98] drop-shadow-[0_34px_56px_rgba(32,48,96,0.16)]"
                />
              )}
            </div>
          </div>

          {/* Coaxial Surgical Titanium Implant + Contact Shadow (pulled out of layout flow) */}
          <div
            ref={implantScrollRef}
            className="absolute top-[calc(100%+12px)] left-1/2 -translate-x-1/2 w-[44%] flex flex-col items-center will-change-transform"
          >
            <div
              ref={implantParallaxRef}
              className="w-full [transform-style:preserve-3d] will-change-transform"
            >
              <div ref={implantBobRef} className="w-full will-change-transform">
                {!implantError && (
                  <img
                    src="/images/tooth-implant.png"
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    onLoad={() => ScrollTrigger.refresh()}
                    onError={() => setImplantError(true)}
                    className="w-full h-auto object-contain select-none drop-shadow-[0_26px_40px_rgba(24,36,72,0.15)]"
                  />
                )}
              </div>
            </div>

            <div
              ref={shadowRef}
              className="absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2 w-[150%] h-[22px] rounded-full bg-[radial-gradient(ellipse,rgba(43,59,107,0.16)_0%,transparent_72%)] blur-sm will-change-transform"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ToothCanvas;
