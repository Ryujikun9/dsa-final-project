import type { ReactNode } from 'react';

interface SectionHeadingProps {
  title: string;
  /** Small grey text right after the title, such as "(Optional)". */
  note?: string;
  /** Element at the right end of the row. */
  aside?: ReactNode;
  className?: string;
}

/** Bold section title inside a step card (Figma: "Location", "Incident Details & Hazards"). */
export function SectionHeading({ title, note, aside, className = '' }: SectionHeadingProps) {
  return (
    <div className={`flex items-baseline gap-1.5 ${className}`}>
      <h2 className="text-lg font-bold text-navy">{title}</h2>
      {note && <span className="text-sm text-placeholder">{note}</span>}
      {aside && <span className="ml-auto">{aside}</span>}
    </div>
  );
}
