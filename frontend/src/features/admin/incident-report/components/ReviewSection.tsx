import type { ReactNode } from 'react';

interface ReviewSectionProps {
  number: number;
  title: string;
  /** Shown at the right of the title row. */
  aside?: ReactNode;
  /** Space above the title row (differs per section in Figma). */
  headerClass?: string;
  className?: string;
  children: ReactNode;
}

/** Numbered card inside the View report panel, such as "1. Reporter information ...". */
export function ReviewSection({ number, title, aside, headerClass = 'pt-6.25', className = '', children }: ReviewSectionProps) {
  return (
    <section className={`w-276 rounded-sheet bg-card shadow-raised ${className}`}>
      <header className={`flex items-start justify-between pr-8.5 pl-6.5 ${headerClass}`}>
        <h3 className="text-button leading-normal font-extrabold text-review-section uppercase">
          {number}. {title}
        </h3>
        {aside}
      </header>
      {children}
    </section>
  );
}
