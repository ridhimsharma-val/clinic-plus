import type { ReactNode } from 'react';

export interface SectionLabelProps {
  children: ReactNode;
  className?: string;
}

export function SectionLabel({ children, className = '' }: SectionLabelProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 bg-[var(--accent-soft)] text-[var(--accent-hover)] text-xs font-medium px-3.5 py-1.5 rounded-full w-fit ${className}`}
    >
      {children}
    </span>
  );
}

export default SectionLabel;
