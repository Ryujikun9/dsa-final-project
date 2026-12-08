import { useState } from 'react';
import closeIcon from '../../../../assets/close.svg';
import fileUploadIcon from '../../../../assets/queue/file-upload.png';
import { VULNERABILITIES, type VulnerabilityId } from '../../../../data/queue';
import {
  EMPTY_RELIEF_REQUEST,
  validateReliefRequest,
  type ReliefRequestErrors,
  type ReliefRequestValues,
} from '../../../../features/queue/requestForm';
import { MobileBottomSheet } from './MobileBottomSheet';
import { MobileRequestField } from './MobileRequestField';

interface MobileRequestSheetProps {
  onCancel: () => void;
  /** highPriority: at least one household vulnerability was ticked. */
  onSubmit: (highPriority: boolean) => void;
}

/** "Request Relief Goods/ Queue Number" sheet (Figma 1110:5231), with the desktop button hover states (1110:6109 / 6226 / 6271). */
export function MobileRequestSheet({ onCancel, onSubmit }: MobileRequestSheetProps) {
  const [ticked, setTicked] = useState<ReadonlySet<VulnerabilityId>>(new Set());
  const toggle = (id: VulnerabilityId, checked: boolean) =>
    setTicked((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });

  const [values, setValues] = useState<ReliefRequestValues>(EMPTY_RELIEF_REQUEST);
  // Errors show after the first Submit, then follow every edit. Contact Number is required on mobile (Figma).
  const [attempted, setAttempted] = useState(false);
  const errors: ReliefRequestErrors = attempted ? validateReliefRequest(values, { contactRequired: true }) : {};
  const field = (key: keyof ReliefRequestValues) => ({
    value: values[key],
    onChange: (value: string) => setValues((current) => ({ ...current, [key]: value })),
    error: errors[key],
  });
  const handleSubmit = () => {
    setAttempted(true);
    if (Object.keys(validateReliefRequest(values, { contactRequired: true })).length === 0) onSubmit(ticked.size > 0);
  };

  const handleUpload = () => {
    // TODO(unconnected): the ID upload has no action yet, same as desktop.
  };

  return (
    <MobileBottomSheet labelledBy="mobile-request-title" onClose={onCancel}>
      {(close) => (
        <div className="flex min-h-0 flex-col overflow-y-auto px-5 pt-6 pb-3.75 font-display">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute top-7 right-5.5 flex size-7 cursor-pointer items-center justify-center rounded-full border border-panel-grey bg-white active:bg-request-placeholder"
          >
            <img src={closeIcon} alt="" className="size-3.5" />
          </button>
          <span className="mx-auto mt-6.25 flex h-6 w-34 items-center justify-center rounded-md bg-status-dispatched/27 text-mobile-caption font-bold text-request-chip-ink">
            RESIDENT VERIFICATION
          </span>
          <h2 id="mobile-request-title" className="mt-2.5 text-center text-mobile-record-popup-title font-bold tracking-tight text-balance text-black">
            Request Relief Goods/ Queue Number
          </h2>
          <p className="text-center text-mobile-caption text-request-muted">
            Please fill out your details to request relief goods and receive queue number.
          </p>
          <p className="mt-1.5 flex min-h-8.75 items-center rounded-lg bg-request-note py-1 px-3.5 text-mobile-footnote text-request-note-ink">
            <strong className="mr-1 font-bold">Note:</strong> Only one (1) representative per household is authorized to
            request relief goods.
          </p>

          <div className="mt-4.5 flex flex-col gap-4">
            <MobileRequestField label="Full Name" required placeholder="Enter Full Name" {...field('fullName')} />
            <MobileRequestField label="Contact Number" required placeholder="09XX-XXX-XXXX" inputMode="tel" {...field('contactNumber')} />
            <div className="grid grid-cols-2 gap-1.5">
              <MobileRequestField label="Age" required placeholder="e.g., 25" inputMode="numeric" {...field('age')} />
              <MobileRequestField label="Household Size" required placeholder="e.g., 4" inputMode="numeric" {...field('householdSize')} />
            </div>
          </div>

          <p className="mt-5.5 ml-3.5 text-xs leading-[13px] text-black">
            Household Vulnerabilities <span className="text-request-optional">(Optional)</span>
          </p>
          <fieldset className="mt-0.5 grid grid-cols-[minmax(0,159px)_minmax(0,1fr)] gap-x-2 gap-y-10.25 rounded-lg border border-black/34 px-4.25 pt-4.25 pb-5.75">
            <legend className="sr-only">Household Vulnerabilities</legend>
            {VULNERABILITIES.map((option) => {
              const checked = ticked.has(option.id);
              return (
                <div key={option.id} className="flex flex-col">
                  <label className="flex cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => toggle(option.id, event.target.checked)}
                      className="size-5.5 shrink-0 cursor-pointer appearance-none rounded-sm border border-field-border bg-white checked:border-primary checked:bg-primary focus-visible:outline-2 focus-visible:outline-primary"
                    />
                    <span className="text-sm leading-tight text-black">{option.label}</span>
                  </label>
                  {checked && (
                    <div className="mt-1 ml-8 flex flex-col">
                      <span className="text-mobile-caption text-black">{option.hint}</span>
                      <button
                        type="button"
                        onClick={handleUpload}
                        className="flex cursor-pointer items-center gap-1 text-mobile-caption font-bold text-black hover:underline"
                      >
                        <img src={fileUploadIcon} alt="" className="size-3.75" />
                        {option.upload}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </fieldset>

          <div className="mt-5.75 flex gap-3 border-t border-panel-grey px-4 pt-4.25">
            <button
              type="button"
              onClick={close}
              className="flex h-8.75 min-w-0 flex-1 basis-0 cursor-pointer items-center justify-center rounded-lg border border-request-border bg-white text-xs font-bold text-black shadow-raised transition hover:bg-mobile-cancel-hover"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="flex h-8.75 min-w-0 flex-1 basis-0 cursor-pointer items-center justify-center rounded-lg bg-primary text-xs font-bold text-white shadow-raised transition hover:bg-navy"
            >
              Submit Request
            </button>
          </div>
        </div>
      )}
    </MobileBottomSheet>
  );
}
