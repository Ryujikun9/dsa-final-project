import checkIcon from '../../../assets/incident-report/check-circle.svg';
import copyIcon from '../../../assets/incident-report/copy.svg';
import { Button } from '../../../components/Button';
import { Modal } from '../../../components/Modal';
import { ReferenceNumberBox } from '../../../components/ReferenceNumberBox';
import { REQUEST_SUBMITTED } from '../../../data/queue';
import { useCopyFeedback } from '../../../lib/useCopyFeedback';

interface RequestSubmittedModalProps {
  /** Shows the red "High Priority" banner (a household vulnerability was ticked). */
  highPriority: boolean;
  onDone: () => void;
}

/** "Request Submitted!" popup over Queue (Figma 1541:4831), 25% larger. Done closes it and shows the Queue. */
export function RequestSubmittedModal({ highPriority, onDone }: RequestSubmittedModalProps) {
  const { copied, copy } = useCopyFeedback(REQUEST_SUBMITTED.referenceNumber);

  return (
    <Modal onClose={onDone} labelledBy="request-submitted-title">
      <div className="flex w-request-done flex-col items-center rounded-feature bg-white px-8 pt-9.75 pb-10.5 font-display shadow-modal backdrop-blur-2xl">
        <img src={checkIcon} alt="" className="size-28" />
        <h2 id="request-submitted-title" className="mt-6 text-display leading-tight font-bold text-black">
          Request Submitted!
        </h2>
        <p className="mt-2.5 w-104 text-center text-xl leading-tight text-popup-muted">
          Please save your queueing and reference numbers below.
        </p>
        {highPriority && (
          <p className="mt-4 flex h-13.5 w-full items-center justify-center rounded-panel border border-priority-high-border bg-priority-high text-button font-bold text-navy">
            High Priority
          </p>
        )}
        <div className="mt-8 grid w-full grid-cols-2 gap-x-6 gap-y-8.25">
          <ReferenceNumberBox size="lg" label="QUEUEING NUMBER" value={REQUEST_SUBMITTED.queueingNumber} />
          <ReferenceNumberBox size="lg" label="REFERENCE NUMBER" value={REQUEST_SUBMITTED.referenceNumber} />
          <Button variant="muted" size="bare" onClick={copy} className="h-17.25 gap-3 rounded-aid text-2xl font-bold">
            <img src={copyIcon} alt="" className="size-7.5" />
            {copied ? 'Reference Copied!' : 'Copy Reference'}
          </Button>
          <Button variant="darken" size="bare" onClick={onDone} className="h-17.25 rounded-aid text-2xl font-bold">
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}
