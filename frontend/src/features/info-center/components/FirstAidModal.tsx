import doIcon from '../../../assets/info-center/care-do.svg';
import dontIcon from '../../../assets/info-center/care-dont.svg';
import { CloseButton } from '../../../components/CloseButton';
import { Modal } from '../../../components/Modal';
import type { FirstAidContent } from '../../../types/infoCenter';
import { CareList } from './CareList';
import { CareSection } from './CareSection';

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
      <article className="flex h-first-aid-modal-h w-first-aid-modal flex-col rounded-dialog bg-white shadow-dialog">
        <header className="flex h-19 shrink-0 items-center justify-between border-b border-ink pr-7.75 pl-10.25">
          <h2 id={TITLE_ID} className="font-display text-2xl font-extrabold text-ink uppercase">
            {content.title}
          </h2>
          <CloseButton label={`Close ${content.title}`} onClick={onClose} />
        </header>
        <div className="flex min-h-0 flex-1 flex-col gap-5 px-6.75 pt-6 pb-6.5">
          <CareSection title="Step-by-Step Care" className="h-care-steps shrink-0 pr-4.5">
            <CareList items={content.steps} />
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
      </article>
    </Modal>
  );
}
