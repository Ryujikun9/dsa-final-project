import { useState } from 'react';
import { Button } from '../../../components/Button';
import { Modal } from '../../../components/Modal';
import { VULNERABILITIES, type VulnerabilityId } from '../../../data/queue';
import { RequestField } from './RequestField';
import { ValidIdDropzone } from './ValidIdDropzone';
import { VulnerabilityOption } from './VulnerabilityOption';

interface RequestReliefModalProps {
  onCancel: () => void;
  /** highPriority: at least one household vulnerability was ticked. */
  onSubmit: (highPriority: boolean) => void;
}

/**
 * "Request Relief Goods/ Queue Number" popup over Queue (Figma 1540:4691), 25% larger.
 * Fields take focus but store nothing; the vulnerability ticks are local state and decide the priority shown next.
 */
export function RequestReliefModal({ onCancel, onSubmit }: RequestReliefModalProps) {
  const [ticked, setTicked] = useState<ReadonlySet<VulnerabilityId>>(new Set());
  const toggle = (id: VulnerabilityId, checked: boolean) =>
    setTicked((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });

  return (
    <Modal onClose={onCancel} labelledBy="request-relief-title">
      <div className="flex w-request flex-col rounded-feature bg-white pt-6.5 pr-11 pb-6.5 pl-11.5 font-display shadow-modal backdrop-blur-2xl">
        <span className="-ml-2.75 flex h-9.75 w-57.75 items-center justify-center rounded-chip bg-status-dispatched/27 text-lg font-bold text-request-chip-ink">
          RESIDENT VERIFICATION
        </span>
        <h2 id="request-relief-title" className="mt-2.25 -ml-1.5 text-4xl leading-tight font-bold text-black">
          Request Relief Goods/ Queue Number
        </h2>
        <p className="-ml-0.5 text-lg text-request-muted">
          Please fill out your details to request relief goods and receive queue number.
        </p>
        <p className="mt-3 flex h-11.5 items-center rounded-field bg-request-note px-5.25 text-label text-request-note-ink">
          <strong className="mr-1 font-bold">Note:</strong> Only one (1) representative per household is authorized to
          request relief goods.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-x-2.25 gap-y-6">
          <RequestField label="Full Name" required placeholder="Enter Full Name" />
          <RequestField label="Age" required placeholder="e.g., 25" />
          <RequestField label="Contact Number" placeholder="09XX-XXX-XXXX" />
          <RequestField label="Household Size" required placeholder="e.g., 4" />
        </div>

        <p className="mt-4.75 text-lg text-black">
          Household Vulnerabilities <span className="text-request-optional">(Optional)</span>
        </p>
        <fieldset className="mt-3.5 grid h-45.5 grid-cols-2 rounded-tile border border-black/34 pt-4.75 pl-5">
          <legend className="sr-only">Household Vulnerabilities</legend>
          {VULNERABILITIES.map((option, index) => (
            <div key={option.id} className={index % 2 === 1 ? 'ml-6.5' : ''}>
              <VulnerabilityOption
                option={option}
                checked={ticked.has(option.id)}
                onChange={(checked) => toggle(option.id, checked)}
              />
            </div>
          ))}
        </fieldset>

        <div className="mt-5">
          <ValidIdDropzone />
        </div>

        <div className="mt-7 flex items-center justify-end gap-5.25 border-t border-panel-grey pt-7 pr-3">
          <Button variant="plain" size="bare" onClick={onCancel} className="h-12 w-46.25 rounded-card border border-panel-grey text-lg font-bold text-black">
            Cancel
          </Button>
          <Button
            variant="darken"
            size="bare"
            onClick={() => onSubmit(ticked.size > 0)}
            className="h-12 w-46.25 rounded-card text-lg font-bold"
          >
            Submit Request
          </Button>
        </div>
      </div>
    </Modal>
  );
}
