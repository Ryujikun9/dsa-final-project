import type { ReactNode } from 'react';
import { StepCard } from './StepCard';
import { StepFooter } from './StepFooter';

interface LocationDetailsCardProps {
  onBack: () => void;
  onContinue: () => void;
  continueLabel?: string;
  continueDisabled?: boolean;
  children: ReactNode;
}

/** The step card shared by 03.1 to 03.4 ("Location, Details, & Evidence"). */
export function LocationDetailsCard({ onBack, onContinue, continueLabel, continueDisabled, children }: LocationDetailsCardProps) {
  return (
    <StepCard
      stage={3}
      title="Location, Details, & Evidence"
      description="Confirm the incident pinpoint, describe hazards, and attach optional photos or video."
      footer={<StepFooter onBack={onBack} onContinue={onContinue} continueLabel={continueLabel} continueDisabled={continueDisabled} />}
    >
      {children}
    </StepCard>
  );
}
