import doIcon from '../../../assets/info-center/care-do.svg';
import dontIcon from '../../../assets/info-center/care-dont.svg';
import { Modal } from '../../../components/Modal';
import type { FirstAidContent } from '../../../types/infoCenter';
import { CareList } from './CareList';
import { CareSection } from './CareSection';
import { InfoPanel } from './InfoPanel';

interface FirstAidModalProps {
  content: FirstAidContent;
  onClose: () => void;
}

const TITLE_ID = 'first-aid-title';

/**
 * First-aid panel over the Information Center dashboard (Figma 776:4123 and its copies).
 * Clicks outside the panel reach the dashboard, so its tabs and links keep working.
 */
export function FirstAidModal({ content, onClose }: FirstAidModalProps) {
  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} tinted passThrough>
      <InfoPanel titleId={TITLE_ID} title={content.title} onClose={onClose}>
        <div className="flex min-h-0 flex-1 flex-col gap-5">
          <CareSection title="Step-by-Step Care" className="h-care-steps shrink-0 pr-4.5">
            <CareList items={content.steps} ordered />
          </CareSection>
          <div className="flex min-h-0 flex-1 gap-7">
            <CareSection title="DO’s" icon={doIcon} className="flex-1 pr-7.5">
              <CareList items={content.dos} />
            </CareSection>
            <CareSection title="DON’Ts" icon={dontIcon} className="flex-1 pr-7.5">
              <CareList items={content.donts} />
            </CareSection>
          </div>
        </div>
      </InfoPanel>
    </Modal>
  );
}
