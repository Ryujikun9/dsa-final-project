import type { ReactNode } from 'react';
import type { ProgressStage } from '../types';

interface StepCardProps {
  stage: ProgressStage;
  title: string;
  description: string;
  children: ReactNode;
  /** Usually a <StepFooter />, pinned to the bottom of the card. */
  footer: ReactNode;
}

/** The form card (Figma 643:1527): "STEP X OF 3", title, description, divider, fields and footer. Grows with its content. */
export function StepCard({ stage, title, description, children, footer }: StepCardProps) {
  return (
    <section
      aria-labelledby="report-step-title"
      className="mx-auto mt-3.5 flex min-h-160 w-report-card flex-col rounded-sheet bg-card px-11.5 pt-9 shadow-raised"
    >
      <p className="font-heading text-lg leading-normal font-bold text-primary">STEP {stage} OF 3</p>
      <h2 id="report-step-title" className="mt-2.5 font-heading text-2xl leading-7 font-extrabold text-navy">
        {title}
      </h2>
      <p className="mt-2.5 text-incident leading-normal text-placeholder">{description}</p>
      <hr className="mt-6 border-panel-grey" />
      {children}
      <div className="mt-auto pb-8.25">{footer}</div>
    </section>
  );
}
