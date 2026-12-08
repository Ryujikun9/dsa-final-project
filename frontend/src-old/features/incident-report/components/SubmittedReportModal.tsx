import { useNavigate } from 'react-router';
import checkIcon from '../../../assets/incident-report/check-circle.svg';
import copyIcon from '../../../assets/incident-report/copy.svg';
import clockIcon from '../../../assets/incident-report/clock-white.svg';
import { Button } from '../../../components/Button';
import { Modal } from '../../../components/Modal';
import { SUBMITTED_PLACEHOLDERS } from '../../../data/incidentReport';
import { ROUTES } from '../../../routes';
import { reportStepPath } from '../steps';
import type { IncidentPriority } from '../types';
import { PriorityBanner } from './PriorityBanner';
import { ReferenceNumberBox } from '../../../components/ReferenceNumberBox';
import { useWithBase } from '../../../lib/routeBase';

interface SubmittedReportModalProps {
  priority: IncidentPriority;
  /** Escape closes the popup and stays on the form. */
  onClose: () => void;
  /** Extra classes on the white panel (mobile shrinks the same popup). */
  className?: string;
}

/** "Incident Report Submitted!" popup over step 03.4 (flow screens 14-17). Only the banner varies by priority. */
export function SubmittedReportModal({ priority, onClose, className = '' }: SubmittedReportModalProps) {
  const navigate = useNavigate();
  const withBase = useWithBase();

  const handleCopy = () => {
    // TODO(unconnected): Copy Reference has no action yet (flow doc, screens 14-17).
  };

  return (
    <Modal onClose={onClose} labelledBy="submitted-title">
      <div
        className={`flex h-popup-h w-popup flex-col items-center rounded-popup bg-white px-16 pt-7.5 shadow-modal backdrop-blur-2xl ${className}`}
      >
        <img src={checkIcon} alt="" className="size-22.5" />
        <h2 id="submitted-title" className="mt-2.5 font-display text-map-title font-bold text-black">
          Incident Report Submitted!
        </h2>
        <p className="mt-1.5 w-105 text-center font-display text-lg leading-tight text-popup-muted">
          Please save your queueing and reference numbers below.
        </p>
        <div className="mt-2.5 w-full">
          <PriorityBanner priority={priority} />
        </div>
        <div className="mt-4 grid w-full grid-cols-2 gap-4.75">
          <ReferenceNumberBox label="QUEUEING NUMBER" value={SUBMITTED_PLACEHOLDERS.queueingNumber} />
          <ReferenceNumberBox label="REFERENCE NUMBER" value={SUBMITTED_PLACEHOLDERS.referenceNumber} />
          <Button variant="muted" size="popup" onClick={handleCopy} className="font-display text-lg font-bold">
            <img src={copyIcon} alt="" className="size-6" />
            Copy Reference
          </Button>
          <Button size="popup" onClick={() => void navigate(withBase(ROUTES.trackStatus))} className="text-base font-extrabold">
            <img src={clockIcon} alt="" className="size-6" />
            Track Status
          </Button>
        </div>
        <button
          type="button"
          onClick={() => void navigate(withBase(reportStepPath('1')))}
          className="mt-5 cursor-pointer text-base font-extrabold text-black underline decoration-1 underline-offset-6 hover:text-primary"
        >
          DONE • Return to Form
        </button>
      </div>
    </Modal>
  );
}
