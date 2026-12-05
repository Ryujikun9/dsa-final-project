import { Button } from '../../../components/Button';

interface StepFooterProps {
  /** Omit on the first step, which has no Back button. */
  onBack?: () => void;
  onContinue: () => void;
  continueLabel?: string;
}

/** Back + Continue row shared by every form step. */
export function StepFooter({ onBack, onContinue, continueLabel = 'Continue' }: StepFooterProps) {
  return (
    <div className="-mr-4.75 ml-5.5 flex items-center">
      {onBack && (
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
      )}
      <Button className="ml-auto" onClick={onContinue}>
        {continueLabel}
      </Button>
    </div>
  );
}
