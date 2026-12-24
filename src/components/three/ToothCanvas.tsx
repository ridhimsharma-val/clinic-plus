import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createToothScene } from '../../three/createToothScene';
import { useLenis } from '../../hooks/useLenisGsap';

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

export interface ToothCanvasProps {
  /** Override the >=1024px desktop gate and show the airy test stage backdrop. */
  forceVisible?: boolean;
}

export function ToothCanvas({ forceVisible = false }: ToothCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const { reducedMotion } = useLenis();
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  );

  const shouldMount = forceVisible || isDesktop;

  useEffect(() => {
    if (!shouldMount) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const controller = createToothScene({
      canvas,
      glowElement: glowRef.current,
      reducedMotion,
    });

    return () => {
      controller.dispose();
    };
  }, [shouldMount, reducedMotion]);

  if (!shouldMount) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-10 pointer-events-none overflow-hidden ${
        forceVisible
          ? 'block bg-[radial-gradient(ellipse_at_50%_55%,#E2E8FF_0%,#F2F5FF_38%,#FFFFFF_75%)]'
          : 'hidden lg:block'
      }`}
    >
      <div
        ref={glowRef}
        className="absolute left-0 top-0 w-[520px] h-[520px] rounded-full blur-3xl will-change-transform bg-[radial-gradient(circle,rgba(91,115,245,0.20)_0%,rgba(190,205,255,0.14)_45%,transparent_72%)]"
      />
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}

export default ToothCanvas;
