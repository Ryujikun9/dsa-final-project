type StepState = 'done' | 'current' | 'upcoming';

interface StepIndicatorProps {
  number: number;
  title: string;
  subtitle: string;
  state: StepState;
}

const CIRCLE: Record<StepState, string> = {
  done: 'bg-success text-white',
  current: 'bg-primary text-white',
  upcoming: 'bg-surface text-black',
};

const TITLE: Record<StepState, string> = {
  done: 'font-extrabold text-black',
  current: 'font-bold text-primary',
  upcoming: 'text-step-muted',
};

/** Numbered circle with a title and subtitle in the progress bar. */
export function StepIndicator({ number, title, subtitle, state }: StepIndicatorProps) {
  return (
    <li aria-current={state === 'current' ? 'step' : undefined} className="flex items-center gap-5">
      <span className={`flex size-12.5 shrink-0 items-center justify-center rounded-full text-xl font-bold ${CIRCLE[state]}`}>
        {number}
      </span>
      <span className="flex flex-col">
        <span className={`text-xl leading-6 ${TITLE[state]}`}>{title}</span>
        <span className="text-label leading-4.5 whitespace-pre text-step-muted">{subtitle}</span>
      </span>
    </li>
  );
}
