import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';
import type { ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import type { ScrollToOptions } from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export interface LenisContextValue {
  lenis: Lenis | null;
  reducedMotion: boolean;
  scrollTo: (target: string | number | HTMLElement, options?: ScrollToOptions) => void;
}

const LenisContext = createContext<LenisContextValue>({
  lenis: null,
  reducedMotion: false,
  scrollTo: () => {},
});

export interface UseLenisGsapOptions {
  onLenisChange?: (lenis: Lenis | null) => void;
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener('change', callback);
  return () => mediaQuery.removeEventListener('change', callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

interface ExternalStore<T> {
  getSnapshot: () => T;
  set: (next: T) => void;
  subscribe: (listener: () => void) => () => void;
}

function createExternalStore<T>(initialValue: T): ExternalStore<T> {
  let value = initialValue;
  const listeners = new Set<() => void>();

  return {
    getSnapshot: () => value,
    set: (next: T) => {
      if (Object.is(value, next)) {
        return;
      }
      value = next;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export function useLenisGsap(options?: UseLenisGsapOptions): {
  lenis: Lenis | null;
  reducedMotion: boolean;
} {
  const onLenisChange = options?.onLenisChange;
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const lenisStore = useMemo(() => createExternalStore<Lenis | null>(null), []);
  const lenisInstance = useSyncExternalStore(
    lenisStore.subscribe,
    lenisStore.getSnapshot,
    () => null,
  );

  useEffect(() => {
    if (reducedMotion) {
      lenisStore.set(null);
      onLenisChange?.(null);
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      anchors: true,
    });

    const handleLenisScroll = () => {
      ScrollTrigger.update();
    };

    const handleGsapTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    lenis.on('scroll', handleLenisScroll);
    gsap.ticker.add(handleGsapTick);
    gsap.ticker.lagSmoothing(0);

    lenisStore.set(lenis);
    onLenisChange?.(lenis);

    return () => {
      lenis.off('scroll', handleLenisScroll);
      gsap.ticker.remove(handleGsapTick);
      lenis.destroy();
      lenisStore.set(null);
      onLenisChange?.(null);
    };
  }, [reducedMotion, lenisStore, onLenisChange]);

  return { lenis: reducedMotion ? null : lenisInstance, reducedMotion };
}

export function LenisProvider({ children }: { children: ReactNode }) {
  const { lenis, reducedMotion } = useLenisGsap();

  const value = useMemo<LenisContextValue>(() => {
    const scrollTo = (target: string | number | HTMLElement, options?: ScrollToOptions) => {
      if (lenis) {
        lenis.scrollTo(target, options);
        return;
      }

      if (typeof window === 'undefined') {
        return;
      }

      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'auto' });
        return;
      }

      const element =
        typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;

      if (element) {
        const offset = options?.offset ?? 0;
        const top = element.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top, behavior: 'auto' });
      }
    };

    return { lenis, reducedMotion, scrollTo };
  }, [lenis, reducedMotion]);

  return createElement(LenisContext.Provider, { value }, children);
}

export function useLenis(): LenisContextValue {
  return useContext(LenisContext);
}
