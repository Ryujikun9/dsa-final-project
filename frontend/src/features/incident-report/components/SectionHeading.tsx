import type { ReactNode } from 'react';

interface SectionHeadingProps {
  title: string;
  /** Small grey text right after the title, such as "(Optional)". */
  note?: string;
  /** Element at the right end of the row. */
  aside?: ReactNode;
  /** Size of the title text. */
  titleClass?: string;
  className?: string;
}

/** Bold section title inside a step card (Figma: "Location", "Incident Details & Hazards"). */
export function SectionHeading({ title, note, aside, titleClass = 'text-lg', className = '' }: SectionHeadingProps) {
  return (
    <div className={`flex items-baseline gap-1.5 ${className}`}>
      <h2 className={`font-bold text-navy ${titleClass}`}>{title}</h2>
      {note && <span className="text-sm text-placeholder">{note}</span>}
      {aside && <span className="ml-auto">{aside}</span>}
    </div>
  );
}
