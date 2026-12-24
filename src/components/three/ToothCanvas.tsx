import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setToothStageTargets } from '../../three/toothState';

gsap.registerPlugin(ScrollTrigger);

export function ToothCanvas() {

  const glowRef = useRef<HTMLDivElement | null>(null);
  const assemblyRef = useRef<HTMLDivElement | null>(null);
  const crownParallaxRef = useRef<HTMLDivElement | null>(null);
  const crownBobRef = useRef<HTMLDivElement | null>(null);
  const glintRef = useRef<HTMLDivElement | null>(null);
  const implantScrollRef = useRef<HTMLDivElement | null>(null);
  const implantParallaxRef = useRef<HTMLDivElement | null>(null);
  const implantBobRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);

  const [crownError, setCrownError] = useState(false);
  const [implantError, setImplantError] = useState(false);

  useEffect(() => {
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

    const desktopPointerQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(min-width: 1024px) and (pointer: fine)')
        : null;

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

        if (glintRef.current) {
          gsap.fromTo(
            glintRef.current,
            { xPercent: -120 },
            {
              keyframes: [
                { xPercent: 120 },
                { xPercent: -120 },
                { xPercent: 120 },
                { xPercent: -120 },
                { xPercent: 120 },
              ],
              ease: 'none',
              scrollTrigger: {
                start: 0,
                end: 'max',
                scrub: 0.45,
                invalidateOnRefresh: true,
              },
            },
          );
        }
      });

      // Subtle desktop Hero pointer depth parallax strictly gated to (min-width: 1024px) and (pointer: fine)
      if (crownParallaxRef.current && implantParallaxRef.current) {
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
          if (
            !desktopPointerQuery?.matches ||
            window.scrollY >= window.innerHeight * 0.82
          ) {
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

        const handleScrollOrResize = () => {
          if (
            !desktopPointerQuery?.matches ||
            window.scrollY >= window.innerHeight * 0.82
          ) {
            resetParallax();
          }
        };

        window.addEventListener('pointermove', handlePointerMove, { passive: true });
        window.addEventListener('scroll', handleScrollOrResize, { passive: true });
        window.addEventListener('resize', handleScrollOrResize, { passive: true });
        document.addEventListener('pointerleave', resetParallax);

        cleanupParallax = () => {
          window.removeEventListener('pointermove', handlePointerMove);
          window.removeEventListener('scroll', handleScrollOrResize);
          window.removeEventListener('resize', handleScrollOrResize);
          document.removeEventListener('pointerleave', resetParallax);
        };
      }
    }

    return () => {
      cleanupParallax?.();
      ctx?.revert();
      setToothStageTargets(null);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none block overflow-hidden"
    >
      {/* Flat ambient halo kept outside preserve-3d so tilted crown never intersects glow plane */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          ref={glowRef}
          className="w-[clamp(280px,78vw,440px)] h-[clamp(280px,78vw,440px)] lg:w-[clamp(480px,40vw,700px)] lg:h-[clamp(480px,40vw,700px)] rounded-full bg-[radial-gradient(circle,rgba(91,115,245,0.14)_0%,rgba(190,205,255,0.08)_44%,transparent_72%)] blur-2xl will-change-transform"
        />
      </div>

      {/* Center anchor stage: crown wrapper scales cleanly across mobile/tablet and lg: desktop */}
      <div className="relative z-10 w-full h-full flex items-center justify-center [perspective:1100px] [transform-style:preserve-3d]">
        <div
          ref={assemblyRef}
          className="relative w-[clamp(124px,32vw,175px)] lg:w-[clamp(290px,25vw,410px)] [transform-style:preserve-3d] will-change-transform"
        >
          {/* Photorealistic Porcelain Crown: ScrollTrigger outer -> Parallax middle -> Idle bob inner */}
          <div
            ref={crownParallaxRef}
            className="w-full [transform-style:preserve-3d] will-change-transform"
          >
            <div ref={crownBobRef} className="relative w-full will-change-transform">
              {!crownError && (
                <>
                  <img
                    src="/images/tooth-crown.png"
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    onLoad={() => ScrollTrigger.refresh()}
                    onError={() => setCrownError(true)}
                    className="w-full h-auto object-contain select-none saturate-[0.80] contrast-[1.04] brightness-[0.98] drop-shadow-[0_34px_56px_rgba(32,48,96,0.16)]"
                  />
                  {/* Alpha-masked specular glint strictly clipped to porcelain crown silhouette */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden"
                    style={{
                      WebkitMaskImage: "url('/images/tooth-crown.png')",
                      maskImage: "url('/images/tooth-crown.png')",
                      WebkitMaskSize: 'contain',
                      maskSize: 'contain',
                      WebkitMaskRepeat: 'no-repeat',
                      maskRepeat: 'no-repeat',
                      WebkitMaskPosition: 'center',
                      maskPosition: 'center',
                    }}
                  >
                    <div
                      ref={glintRef}
                      className="relative -top-[20%] -left-[20%] w-[140%] h-[140%] bg-[linear-gradient(112deg,transparent_34%,rgba(255,255,255,0.52)_50%,rgba(228,233,255,0.28)_57%,transparent_70%)] will-change-transform"
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Coaxial Surgical Titanium Implant + Contact Shadow (pulled out of layout flow) */}
          <div
            ref={implantScrollRef}
            className="absolute top-[calc(100%+2px)] lg:top-[calc(100%-6px)] left-1/2 -translate-x-1/2 w-[42%] lg:w-[44%] flex flex-col items-center will-change-transform"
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
              className="absolute top-[calc(100%+4px)] left-1/2 -translate-x-1/2 w-[150%] h-[18px] lg:h-[22px] rounded-full bg-[radial-gradient(ellipse,rgba(43,59,107,0.16)_0%,transparent_72%)] blur-sm will-change-transform"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ToothCanvas;
