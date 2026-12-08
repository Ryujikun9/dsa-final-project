import doIcon from '../../../../assets/info-center/care-do.svg';
import dontIcon from '../../../../assets/info-center/care-dont.svg';
import { CloseButton } from '../../../../components/CloseButton';
import { Modal } from '../../../../components/Modal';
import type { FirstAidContent } from '../../../../types/infoCenter';
import { MobileCareSection } from './MobileCareSection';

interface MobileFirstAidPopupProps {
  content: FirstAidContent;
  onClose: () => void;
}

const TITLE_ID = 'mobile-first-aid-popup-title';

/**
 * First-aid popup over the Information Center (Figma firstaid/pop-up 1661:14476, thermal burns 1661:14528).
 * Same content and icons as the desktop panel, stacked in one scrolling column.
 */
export function MobileFirstAidPopup({ content, onClose }: MobileFirstAidPopupProps) {
  return (
    <div className="fixed inset-0 z-1000 bg-linear-to-b from-mobile-scrim-from to-mobile-scrim-to">
      <Modal onClose={onClose} labelledBy={TITLE_ID} blurBackdrop={false} contained closeOnBackdrop>
        {(close) => (
          <article className="mt-mobile-aid-popup-top flex h-[min(var(--spacing-mobile-aid-popup-h),calc(100dvh-185px))] w-mobile-aid-popup-w flex-col overflow-hidden rounded-info bg-white shadow-raised">
            <header className="flex h-11.5 shrink-0 items-center justify-between border-b border-ink pr-4.5 pl-5.75">
              <h2 id={TITLE_ID} className="font-display text-base leading-4.25 font-extrabold tracking-heading text-ink uppercase">
                {content.title}
              </h2>
              <CloseButton label={`Close ${content.title}`} onClick={close} />
            </header>
            <div className="flex min-h-0 flex-1 flex-col gap-5.75 overflow-y-auto px-5 pt-3.5 pb-10">
              <MobileCareSection title="Step-by-Step Care" items={content.steps} text="step" />
              <MobileCareSection title="DO’s" icon={doIcon} items={content.dos} text="advice" />
              <MobileCareSection title="DON’Ts" icon={dontIcon} items={content.donts} boldLabels={false} text="advice" />
            </div>
          </article>
        )}
      </Modal>
    </div>
  );
}
