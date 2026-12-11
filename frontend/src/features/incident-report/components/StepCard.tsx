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

/** The white form card: "STEP X OF 3", title, description, divider, fields and footer. */
export function StepCard({ stage, title, description, children, footer }: StepCardProps) {
  return (
    <section
      aria-labelledby="report-step-title"
      className="mx-28 mt-3.25 flex min-h-report-card-h flex-col rounded-sheet bg-card pt-9.75 pr-19.25 pl-11.75 shadow-raised"
    >
      <p className="text-xl leading-normal font-bold text-primary">STEP {stage} OF 3</p>
      <h1 id="report-step-title" className="text-step-title font-bold text-navy">
        {title}
      </h1>
      <p className="mt-2.5 text-xl leading-normal text-placeholder">{description}</p>
      <hr className="mt-7.5 border-panel-grey" />
      {children}
      <div className="mt-auto pb-9.5">{footer}</div>
    </section>
  );
}
