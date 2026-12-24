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
  const crownBobRef = useRef<HTMLDivElement | null>(null);
  const implantScrollRef = useRef<HTMLDivElement | null>(null);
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

    let ctx: gsap.Context | null = null;

    if (!prefersReducedMotion) {
      ctx = gsap.context(() => {
        if (crownBobRef.current) {
          gsap.fromTo(
            crownBobRef.current,
            { y: -8 },
            {
              y: 8,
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
            { y: -6 },
            {
              y: 6,
              duration: 2.8,
              delay: 0.45,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: -1,
            },
          );
        }
      });
    }

    return () => {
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
          className="w-[740px] h-[740px] rounded-full bg-[radial-gradient(circle,rgba(91,115,245,0.14)_0%,rgba(190,205,255,0.08)_44%,transparent_72%)] blur-2xl will-change-transform"
        />
      </div>

      <div className="relative z-10 w-full h-full flex items-center justify-center [perspective:1100px] [transform-style:preserve-3d]">
        {/* Floating Tooth Assembly Wrapper */}
        <div
          ref={assemblyRef}
          className="relative flex flex-col items-center [transform-style:preserve-3d] will-change-transform"
        >
          {/* Photorealistic Porcelain Crown */}
          <div ref={crownBobRef} className="will-change-transform">
            {!crownError && (
              <img
                src="/images/tooth-crown.png"
                alt=""
                aria-hidden="true"
                draggable={false}
                onLoad={() => ScrollTrigger.refresh()}
                onError={() => setCrownError(true)}
                className="w-[clamp(320px,26vw,440px)] max-h-[42vh] h-auto object-contain select-none saturate-[0.80] contrast-[1.04] brightness-[0.98] drop-shadow-[0_36px_58px_rgba(32,48,96,0.16)]"
              />
            )}
          </div>

          {/* Coaxial Surgical Titanium Implant */}
          <div
            ref={implantScrollRef}
            className="flex flex-col items-center will-change-transform -mt-3"
          >
            <div ref={implantBobRef} className="will-change-transform">
              {!implantError && (
                <img
                  src="/images/tooth-implant.png"
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  onLoad={() => ScrollTrigger.refresh()}
                  onError={() => setImplantError(true)}
                  className="w-[clamp(140px,11.5vw,190px)] max-h-[30vh] h-auto object-contain select-none drop-shadow-[0_28px_44px_rgba(24,36,72,0.15)]"
                />
              )}
            </div>
          </div>

          {/* Elliptical Contact Shadow */}
          <div
            ref={shadowRef}
            className="w-[220px] h-[26px] mt-4 rounded-full bg-[radial-gradient(ellipse,rgba(43,59,107,0.16)_0%,transparent_72%)] blur-sm will-change-transform"
          />
        </div>
      </div>
    </div>
  );
}

export default ToothCanvas;
