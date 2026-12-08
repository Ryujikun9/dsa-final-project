import dontIcon from '../../../assets/info-center/care-dont.svg';
import type { EducationalFactCare } from '../../../types/infoCenter';
import { CareList } from './CareList';
import { CareSection } from './CareSection';

interface FactPanelProps {
  care: EducationalFactCare;
  image: string;
}

/**
 * Body of an Educational Facts panel (Figma 1607:8995 and its copies): Key Facts about the
 * hazard on the left; the fact's photo above the DON'Ts on the right.
 */
export function FactPanel({ care, image }: FactPanelProps) {
  return (
    <div className="flex min-h-0 flex-1 gap-7">
      <CareSection title="Key Facts" className="flex-1 pr-7">
        <CareList items={care.facts} />
      </CareSection>
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <div className="relative h-care-steps shrink-0 overflow-hidden rounded-sheet">
          <img src={image} alt="" className="size-full object-cover" />
          <div className="absolute inset-0 rounded-sheet shadow-field" />
        </div>
        <CareSection title="DON’Ts" icon={dontIcon} className="min-h-0 flex-1 pr-7">
          <CareList items={care.donts} boldLabels={false} />
        </CareSection>
      </div>
    </div>
  );
}
