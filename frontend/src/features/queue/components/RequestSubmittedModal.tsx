import checkIcon from '../../../assets/incident-report/check-circle.svg';
import copyIcon from '../../../assets/incident-report/copy.svg';
import { Button } from '../../../components/Button';
import { Modal } from '../../../components/Modal';
import { ReferenceNumberBox } from '../../../components/ReferenceNumberBox';
import { REQUEST_SUBMITTED } from '../../../data/queue';

interface RequestSubmittedModalProps {
  onDone: () => void;
}

/** "Request Submitted!" popup over Queue (Figma 352:221 / 895:5031). */
export function RequestSubmittedModal({ onDone }: RequestSubmittedModalProps) {
  const handleCopy = () => {
    // TODO(unconnected): Copy Reference has no action yet (flow doc, screen 38).
  };

  return (
    <Modal onClose={onDone} labelledBy="request-submitted-title">
      <div className="flex w-request-done flex-col items-center rounded-popup bg-white px-7.5 pt-9 pb-9 font-display shadow-modal backdrop-blur-2xl">
        <img src={checkIcon} alt="" className="size-22.5" />
        <h2 id="request-submitted-title" className="mt-5 text-map-title font-bold text-black">
          Request Submitted!
        </h2>
        <p className="mt-3 w-90 text-center text-lg leading-tight text-popup-muted">
          Please save your queueing and reference numbers below.
        </p>
        <div className="mt-6.5 grid w-full grid-cols-2 gap-x-4.75 gap-y-7.5">
          <ReferenceNumberBox label="QUEUEING NUMBER" value={REQUEST_SUBMITTED.queueingNumber} />
          <ReferenceNumberBox label="REFERENCE NUMBER" value={REQUEST_SUBMITTED.referenceNumber} />
          <Button variant="muted" size="popup" onClick={handleCopy} className="w-full text-xl font-bold">
            <img src={copyIcon} alt="" className="size-6" />
            Copy Reference
          </Button>
          <Button variant="darken" size="popup" onClick={onDone} className="w-full text-xl font-bold">
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}
