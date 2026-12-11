import { useState } from 'react';
import type { ReviewStatus } from '../../../../data/admin/incidentReports';
import { StatusSelect } from './StatusSelect';

export interface ReviewDecisionValues {
  decision: ReviewStatus;
  responseUnit: string;
  remarks: string;
}

interface ReviewDecisionFooterProps {
  decision: ReviewStatus;
  responseUnit: string;
  remarks: string;
  saving?: boolean;
  error?: string | null;
  onFinish: (values: ReviewDecisionValues) => Promise<void> | void;
  onClose: () => void;
}

const BOX = 'h-14 rounded-search border border-decision-border bg-decision';

/** Admin decision, editable response unit, editable remarks and Cancel / Finish (bottom of Figma 1571:11723). */
export function ReviewDecisionFooter({
  decision,
  responseUnit,
  remarks,
  saving = false,
  error = null,
  onFinish,
  onClose,
}: ReviewDecisionFooterProps) {
  const [status, setStatus] = useState<ReviewStatus>(decision);
  const [unitText, setUnitText] = useState(responseUnit);
  const [remarksText, setRemarksText] = useState(remarks);

  const handleFinish = () => {
    if (saving) return;
    void onFinish({
      decision: status,
      responseUnit: unitText,
      remarks: remarksText,
    });
  };

  return (
    <div className="pt-2.25 pr-10.25 pb-8.25 pl-8.25">
      <div className="flex gap-2.75 text-body leading-normal font-bold text-decision-label">
        <p className="w-134.5">ADMIN DECISION / STATUS</p>
        <label htmlFor="review-response-unit">ASSIGNED RESPONSE UNIT</label>
      </div>
      <div className="mt-4.5 flex gap-2.75">
        <div className="w-134.5">
          <StatusSelect value={status} onChange={setStatus} />
        </div>
        <input
          id="review-response-unit"
          type="text"
          value={unitText}
          onChange={(event) => setUnitText(event.target.value)}
          disabled={saving}
          placeholder="Enter assigned response unit (e.g. BDRRMC Rescue Team Alpha)"
          className={`flex-1 px-4.5 text-card-title font-semibold text-black outline-none placeholder:font-normal placeholder:text-input-placeholder focus:ring-2 focus:ring-primary/40 disabled:opacity-60 ${BOX}`}
        />
      </div>
      <div className="mt-4.5 flex items-center">
        <label htmlFor="review-admin-remarks" className="w-55 text-body font-bold text-review-caption">
          Dispatch / Admin Remarks:
        </label>
        <input
          id="review-admin-remarks"
          type="text"
          value={remarksText}
          onChange={(event) => setRemarksText(event.target.value)}
          disabled={saving}
          placeholder="Enter dispatch update / remarks shown to reporter (e.g. 4 mins away)"
          className="h-12 flex-1 rounded-search border border-remarks-border bg-white px-4.5 text-body font-semibold text-navy shadow-raised outline-none placeholder:font-normal placeholder:text-input-placeholder focus:border-primary disabled:opacity-60"
        />
      </div>
      {error && (
        <p role="alert" className="mt-3 text-subtitle font-semibold text-exit">
          {error}
        </p>
      )}
      <div className="mt-9.25 flex gap-2.75">
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          className="h-14 w-134.5 cursor-pointer rounded-search border border-cancel-border bg-white text-card-title font-bold text-review-caption hover:bg-notes disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleFinish}
          disabled={saving}
          className="h-14 flex-1 cursor-pointer rounded-search bg-finish text-card-title font-bold text-white hover:brightness-125 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Finish'}
        </button>
      </div>
    </div>
  );
}
