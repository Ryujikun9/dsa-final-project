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
      <div className="flex w-request-done flex-col items-center rounded-feature bg-white pt-22 pb-16.5 font-display shadow-modal backdrop-blur-2xl">
        <img src={checkIcon} alt="" className="size-28" />
        <h2 id="request-submitted-title" className="mt-8 text-display leading-tight font-bold text-black">
          Request Submitted!
        </h2>
        <p className="mt-8.75 text-center text-xl leading-tight text-popup-muted">
          {REQUEST_SUBMITTED_MESSAGE[0]}
          <br />
          {REQUEST_SUBMITTED_MESSAGE[1]}
        </p>
        <Button variant="darken" size="bare" onClick={onDone} className="mt-21 h-17.25 w-70 rounded-aid text-2xl font-bold">
          Done
        </Button>
      </div>
    </Modal>
  );
}
