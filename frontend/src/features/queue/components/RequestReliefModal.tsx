import { Button } from '../../../components/Button';
import { Modal } from '../../../components/Modal';
import { RequestField } from './RequestField';
import { RequiredMark } from './RequiredMark';
import { ValidIdDropzone } from './ValidIdDropzone';

interface RequestReliefModalProps {
  onCancel: () => void;
  onSubmit: () => void;
}

/** "Request Relief Goods/ Queue Number" popup over Queue (Figma 352:187 / 895:4998). Fields are display-only. */
export function RequestReliefModal({ onCancel, onSubmit }: RequestReliefModalProps) {
  return (
    <Modal onClose={onCancel} labelledBy="request-relief-title">
      <div className="flex w-request flex-col rounded-popup bg-white px-11 pt-9 pb-7 font-display shadow-modal backdrop-blur-2xl">
        <span className="ml-1 flex h-10 w-62 items-center justify-center rounded-chip bg-status-dispatched/27 text-lg font-bold text-request-chip-ink">
          RESIDENT VERIFICATION
        </span>
        <h2 id="request-relief-title" className="mt-2.75 text-center text-4xl font-bold text-black">
          Request Relief Goods/ Queue Number
        </h2>
        <p className="mt-1.5 text-center text-xl leading-snug text-balance text-request-muted">
          Please fill out your details to request relief goods and receive queue number.
        </p>

        <RequestField label="Full Name" required placeholder="Enter Full Name" className="mt-4.25" />
        <div className="mt-4 grid grid-cols-2 gap-2">
          <RequestField label="Contact Number" required placeholder="09XX-XXX-XXXX" />
          <RequestField label="Household Size" required placeholder="e.g., 4" />
        </div>
        <RequestField
          label="Request Relief Goods (Optional)"
          placeholder="Specify any urgent dietary, infant, medical, or senior needs..."
          tall
          className="mt-4"
        />
        <span className="mt-5.5 ml-2 text-lg text-black">
          Upload Valid ID (Required)
          <RequiredMark />
        </span>
        <div className="mt-1.5">
          <ValidIdDropzone />
        </div>

        <div className="mt-5 flex items-center justify-end gap-2 border-t border-panel-grey pt-4.5 pr-1.5">
          <Button variant="plain" size="bare" onClick={onCancel} className="h-13 w-28 rounded-nav text-lg font-bold text-black">
            Cancel
          </Button>
          <Button variant="darken" size="bare" onClick={onSubmit} className="h-13 w-50 rounded-nav text-lg font-bold">
            Submit Request
          </Button>
        </div>
      </div>
    </Modal>
  );
}
