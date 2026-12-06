import { Button } from '../../../components/Button';
import { Modal } from '../../../components/Modal';
import { RequestField } from './RequestField';

interface RequestReliefModalProps {
  onCancel: () => void;
  onSubmit: () => void;
}

/** "Request Relief Goods" popup over Queue (Figma 352:187). Fields take focus but store nothing. */
export function RequestReliefModal({ onCancel, onSubmit }: RequestReliefModalProps) {
  return (
    <Modal onClose={onCancel} labelledBy="request-relief-title">
      <div className="flex w-request flex-col rounded-feature bg-white pt-9.5 pr-12.5 pb-6.25 pl-11.5 font-display shadow-modal backdrop-blur-2xl">
        <span className="flex h-9.75 w-57.75 items-center justify-center self-center rounded-chip bg-status-dispatched/27 text-lg font-bold text-request-chip-ink">
          RESIDENT VERIFICATION
        </span>
        <h2 id="request-relief-title" className="mt-2 text-center text-request-title leading-tight font-bold text-black">
          Request Relief Goods
        </h2>
        <p className="-mt-0.5 text-center text-lg text-request-muted">Please fill out your details to request relief goods</p>

        <RequestField label="Full Name" required placeholder="Enter Full Name" className="mt-5.5" />
        <RequestField label="Contact Number" required placeholder="09XX-XXX-XXXX" className="mt-4" />
        <RequestField
          label="Request Relief Goods"
          required
          placeholder="Specify any urgent dietary, infant, medical, or senior needs..."
          multiline
          className="mt-6"
        />
        <RequestField
          label="Reason for Relief Request"
          required
          placeholder="Briefly Explain your current situation (e.g., displacement, damaged home, loss of livelihood)"
          multiline
          className="mt-5"
        />

        <p className="mt-5.25 rounded-field bg-request-note p-5 pr-17 text-lg leading-tight text-request-note-ink">
          <strong className="font-bold">Note:</strong> All requests are up for approval and subject to priority
          assessment and available resources.
        </p>

        <div className="mt-5.5 flex items-center justify-end gap-2.5 border-t border-panel-grey pt-5 pr-1">
          <Button variant="plain" size="bare" onClick={onCancel} className="h-12 w-25.25 rounded-card text-lg font-bold text-black">
            Cancel
          </Button>
          <Button variant="darken" size="bare" onClick={onSubmit} className="h-12 w-46.25 rounded-card text-lg font-bold">
            Submit Request
          </Button>
        </div>
      </div>
    </Modal>
  );
}
