import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createToothScene } from '../../three/createToothScene';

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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  );

  useEffect(() => {
    if (!isDesktop) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const controller = createToothScene({
      canvas,
      glowElement: glowRef.current,
    });

    return () => {
      controller.dispose();
    };
  }, [isDesktop]);

  if (!isDesktop) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-10 pointer-events-none hidden lg:block overflow-hidden"
    >
      <div
        ref={glowRef}
        className="absolute left-0 top-0 w-[520px] h-[520px] rounded-full blur-3xl will-change-transform bg-[radial-gradient(circle,rgba(91,115,245,0.14)_0%,transparent_70%)]"
      />
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}

export default ToothCanvas;
