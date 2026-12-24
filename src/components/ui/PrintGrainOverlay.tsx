import { useId } from 'react';

export interface PrintGrainOverlayProps {
  className?: string;
}

export function PrintGrainOverlay({ className = '' }: PrintGrainOverlayProps) {
  const filterId = useId();

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full opacity-[0.028] mix-blend-soft-light ${className}`}
    >
      <filter id={filterId}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.82"
          numOctaves="3"
          stitchTiles="stitch"
        />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${filterId})`} />
    </svg>
  );
}

export default PrintGrainOverlay;
