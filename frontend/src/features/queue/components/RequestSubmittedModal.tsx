import checkIcon from '../../../assets/incident-report/check-circle.svg';
import { Button } from '../../../components/Button';
import { Modal } from '../../../components/Modal';
import { REQUEST_SUBMITTED_MESSAGE } from '../../../data/queue';

interface RequestSubmittedModalProps {
  onDone: () => void;
}

/** "Request Submitted!" popup over Queue (Figma 352:221). Done closes it and shows the Queue. */
export function RequestSubmittedModal({ onDone }: RequestSubmittedModalProps) {
  return (
    <Modal onClose={onDone} labelledBy="request-submitted-title">
      <div className="flex w-request-done flex-col items-center rounded-popup bg-white pt-17.5 pb-13.25 font-display shadow-modal backdrop-blur-2xl">
        <img src={checkIcon} alt="" className="size-22.5" />
        <h2 id="request-submitted-title" className="mt-6.5 text-map-title leading-tight font-bold text-black">
          Request Submitted!
        </h2>
        <p className="mt-7 text-center text-base leading-tight text-popup-muted">
          {REQUEST_SUBMITTED_MESSAGE[0]}
          <br />
          {REQUEST_SUBMITTED_MESSAGE[1]}
        </p>
        <Button variant="darken" size="popup" onClick={onDone} className="mt-16.75 text-lg font-bold">
          Done
        </Button>
      </div>
    </Modal>
  );
}
