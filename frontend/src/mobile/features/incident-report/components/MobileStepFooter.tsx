import { Button } from '../../../../components/Button';

interface MobileStepFooterProps {
  /** Omit on the first step, which has no Back button. */
  onBack?: () => void;
  onContinue: () => void;
  continueLabel?: string;
}

const SIZE =
  'h-mobile-step-button-h w-mobile-step-button rounded-mobile-step-button border border-navy/40 text-base font-bold shadow-raised';

/** Back + Continue row at the bottom of each step card. */
export function MobileStepFooter({ onBack, onContinue, continueLabel = 'Continue' }: MobileStepFooterProps) {
  return (
    <div className="flex items-center px-0.5">
      {onBack && (
        <Button variant="outline" size="bare" className={`${SIZE} text-black!`} onClick={onBack}>
          Back
        </Button>
      )}
      <Button size="bare" className={`ml-auto ${SIZE}`} onClick={onContinue}>
        {continueLabel}
      </Button>
    </div>
  );
}
