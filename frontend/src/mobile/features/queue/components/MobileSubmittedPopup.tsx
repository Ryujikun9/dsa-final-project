import checkIcon from '../../../../assets/incident-report/check-circle.svg';
import copyIcon from '../../../../assets/incident-report/copy.svg';
import { Modal } from '../../../../components/Modal';
import { REQUEST_SUBMITTED } from '../../../../data/queue';
import { useCopyFeedback } from '../../../../lib/useCopyFeedback';

interface MobileSubmittedPopupProps {
  highPriority: boolean;
  onDone: () => void;
}

function NumberBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex h-21.25 flex-col items-center justify-center gap-1.5 rounded-[14px] border border-panel-grey bg-card/72">
      <span className="text-mobile-caption text-navy">{label}</span>
      <span className="text-base text-primary">{value}</span>
    </div>
  );
}

/** "Request Submitted!" popup (Figma 1110:5305) with the Done hover state (1110:6076). Same icons as desktop. Copy Reference turns green and says copied after each press. */
export function MobileSubmittedPopup({ highPriority, onDone }: MobileSubmittedPopupProps) {
  const { copied, copy } = useCopyFeedback(REQUEST_SUBMITTED.referenceNumber);

  return (
    <div className="fixed inset-0 z-1000 bg-linear-to-b from-mobile-scrim-from to-mobile-scrim-to">
      <Modal onClose={onDone} labelledBy="mobile-submitted-title" blurBackdrop={false} contained>
        {(close) => (
          <div className="flex w-mobile-submitted-w flex-col items-center rounded-[22px] bg-white px-4.75 pt-6.5 pb-5 font-display shadow-raised">
            <img src={checkIcon} alt="" className="size-14" />
            <h2 id="mobile-submitted-title" className="mt-4 text-mobile-record-popup-title leading-[normal] font-bold text-black">
              Request Submitted!
            </h2>
            <p className="mt-2.5 w-56 text-center text-xs leading-tight text-popup-muted">
              Please save your queueing and reference numbers below.
            </p>
            {highPriority && (
              <p className="mt-4.5 flex h-7.5 w-66 items-center justify-center rounded-lg border border-priority-high-border bg-priority-high text-xs font-bold text-navy">
                High Priority
              </p>
            )}
            <div className="mt-5.5 grid w-full grid-cols-2 gap-x-3.25 gap-y-7.5">
              <NumberBox label="QUEUEING NUMBER" value={REQUEST_SUBMITTED.queueingNumber} />
              <NumberBox label="REFERENCE NUMBER" value={REQUEST_SUBMITTED.referenceNumber} />
              <button
                type="button"
                onClick={copy}
                aria-live="polite"
                className={`flex h-11.5 cursor-pointer items-center justify-center gap-1.5 rounded-[14px] text-xs font-bold transition ${
                  copied ? 'bg-success/15 text-success-deep' : 'bg-panel-grey/72 text-navy hover:bg-panel-grey'
                }`}
              >
                <img src={copied ? checkIcon : copyIcon} alt="" className="size-3.5" />
                {copied ? 'Reference Copied!' : 'Copy Reference'}
              </button>
              <button
                type="button"
                onClick={close}
                className="flex h-11.5 cursor-pointer items-center justify-center rounded-[14px] bg-primary text-base font-bold text-white transition hover:bg-navy"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
