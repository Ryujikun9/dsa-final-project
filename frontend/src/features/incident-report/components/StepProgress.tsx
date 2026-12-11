import { PROGRESS_STAGES } from '../../../data/incidentReport';
import type { ProgressStage } from '../types';
import { StepIndicator } from './StepIndicator';

/** Three-part progress bar above the form card (Figma 643:1514). */
export function StepProgress({ current }: { current: ProgressStage }) {
  return (
    <ol
      aria-label="Report progress"
      className="mx-auto flex h-22.5 w-report-card items-center rounded-search bg-card pl-25.5"
    >
      {PROGRESS_STAGES.map(({ stage, title, subtitle }) => (
        <StepIndicator
          key={stage}
          number={stage}
          title={title}
          subtitle={subtitle}
          state={stage < current ? 'done' : stage === current ? 'current' : 'upcoming'}
        />
      ))}
    </ol>
  );
}
