import { PROGRESS_STAGES } from '../../../data/incidentReport';
import type { ProgressStage } from '../types';
import { StepIndicator } from './StepIndicator';

/** Three-part progress bar above the form card. */
export function StepProgress({ current }: { current: ProgressStage }) {
  return (
    <ol
      aria-label="Report progress"
      className="mx-28 flex h-23.5 items-center justify-between rounded-sheet bg-card pr-17.5 pl-11.75"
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
