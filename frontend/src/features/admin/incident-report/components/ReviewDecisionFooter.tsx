import { useState } from 'react';
import type { ReviewStatus } from '../../../../data/admin/incidentReports';
import { StatusSelect } from './StatusSelect';

interface ReviewDecisionFooterProps {
  decision: ReviewStatus;
  responseUnit: string;
  remarks: string;
  onClose: () => void;
}

const BOX = 'h-14 rounded-search border border-decision-border bg-decision';

/** Admin decision, response unit, remarks and Cancel / Finish (bottom of Figma 1571:11723). */
export function ReviewDecisionFooter({ decision, responseUnit, remarks, onClose }: ReviewDecisionFooterProps) {
  // Local only: the chosen status is not saved anywhere.
  const [status, setStatus] = useState(decision);
  const handleFinish = () => {
    // TODO(unconnected): no backend; Finish only closes the panel.
    onClose();
  };

  return (
    <div className="pt-2.25 pr-10.25 pb-8.25 pl-8.25">
      <div className="flex gap-2.75 text-base leading-normal font-extrabold text-decision-label">
        <p className="w-134.5">ADMIN DECISION / STATUS</p>
        <p>ASSIGNED RESPONSE UNIT</p>
      </div>
      <div className="mt-4.5 flex gap-2.75">
        <div className="w-134.5">
          <StatusSelect value={status} onChange={setStatus} />
        </div>
        <p className={`flex flex-1 items-center pl-4.5 text-lg font-semibold text-black ${BOX}`}>{responseUnit}</p>
      </div>
      <div className="mt-4.5 flex items-center">
        <p className="w-55 text-base font-bold text-review-caption">Dispatch / Admin Remarks:</p>
        <p className="flex h-12 flex-1 items-center rounded-search border border-remarks-border bg-white pl-4.5 text-base font-semibold text-file-meta shadow-raised">
          {remarks}
        </p>
      </div>
      <div className="mt-9.25 flex gap-2.75">
        <button
          type="button"
          onClick={onClose}
          className="h-14 min-w-0 flex-1 basis-0 cursor-pointer rounded-search border border-cancel-border bg-white text-xl font-bold text-review-caption hover:bg-notes"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleFinish}
          className="h-14 min-w-0 flex-1 basis-0 cursor-pointer rounded-search bg-finish text-xl font-bold text-white hover:brightness-125"
        >
          Finish
        </button>
      </div>
    </div>
  );
}
