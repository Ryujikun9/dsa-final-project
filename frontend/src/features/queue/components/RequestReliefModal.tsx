import { useState, type FormEvent } from 'react';
import { Button } from '../../../components/Button';
import { Modal } from '../../../components/Modal';
import { VULNERABILITIES, type VulnerabilityId } from '../../../data/queue';
import {
  SubmitError,
  submitReliefRequest,
  type ReliefRequestForm,
  type SubmitResult,
} from '../../../services/reliefRequests';
import {
  SERVER_FIELD_TO_KEY,
  validateAge,
  validateContactNumber,
  validateFile,
  validateFirstName,
  validateLastName,
  validateMiddleInitial,
  validateHouseholdSize,
  validateRequestForm,
  type RequestErrors,
  type RequestFieldKey,
} from '../requestValidation';
import { RequestField } from './RequestField';
import { ValidIdDropzone } from './ValidIdDropzone';
import { VulnerabilityOption } from './VulnerabilityOption';

interface RequestReliefModalProps {
  onCancel: () => void;
  /** Called with the saved request (reference number, queue number, priority). */
  onSubmit: (result: SubmitResult) => void;
  /** Called when the server says registration closed or the batch filled up while the form was open. */
  onUnavailable: (reason: 'closed' | 'full') => void;
}

type TextField = 'firstName' | 'middleInitial' | 'lastName' | 'age' | 'contactNumber' | 'householdSize';

const TEXT_VALIDATORS: Record<TextField, (value: string) => string | undefined> = {
  firstName: validateFirstName,
  middleInitial: validateMiddleInitial,
  lastName: validateLastName,
  age: validateAge,
  contactNumber: validateContactNumber,
  householdSize: validateHouseholdSize,
};

const EMPTY_FORM: ReliefRequestForm = {
  firstName: '',
  middleInitial: '',
  lastName: '',
  age: '',
  contactNumber: '',
  householdSize: '',
  vulnerabilities: new Set(),
  validId: null,
  vulnerabilityFiles: {},
};

/**
 * "Request Relief Goods/ Queue Number" popup over Queue (Figma 1540:4691).
 * Every field is checked as you leave it and again on Submit; the backend checks everything once more.
 * Priority comes from the ticked vulnerabilities (0 = Low, 1 = Medium, 2+ = High), each needing its ID.
 */
export function RequestReliefModal({ onCancel, onSubmit, onUnavailable }: RequestReliefModalProps) {
  const [form, setForm] = useState<ReliefRequestForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<RequestErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const setError = (key: RequestFieldKey, message: string | undefined) =>
    setErrors((current) => {
      const next = { ...current };
      if (message) next[key] = message;
      else delete next[key];
      return next;
    });

  const setText = (field: TextField, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    // Once a field shows an error, re-check it while typing so the message clears as soon as it's fixed.
    if (errors[field]) setError(field, TEXT_VALIDATORS[field](value));
    // Editing any part of the name clears "this name is already registered".
    if ((field === 'firstName' || field === 'middleInitial' || field === 'lastName') && errors.name) setError('name', undefined);
  };

  const toggleVulnerability = (id: VulnerabilityId, checked: boolean) => {
    setForm((current) => {
      const vulnerabilities = new Set(current.vulnerabilities);
      const vulnerabilityFiles = { ...current.vulnerabilityFiles };
      if (checked) vulnerabilities.add(id);
      else {
        vulnerabilities.delete(id);
        delete vulnerabilityFiles[id];
      }
      return { ...current, vulnerabilities, vulnerabilityFiles };
    });
    if (!checked) setError(`file-${id}`, undefined);
  };

  const setVulnerabilityFile = (id: VulnerabilityId, file: File | null) => {
    setForm((current) => {
      const vulnerabilityFiles = { ...current.vulnerabilityFiles };
      if (file) vulnerabilityFiles[id] = file;
      else delete vulnerabilityFiles[id];
      return { ...current, vulnerabilityFiles };
    });
    setError(`file-${id}`, file ? validateFile(file, true) : undefined);
  };

  const setValidId = (file: File | null) => {
    setForm((current) => ({ ...current, validId: file }));
    setError('validId', file ? validateFile(file, true) : undefined);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setFormError(null);

    const found = validateRequestForm(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setFormError('Please fix the highlighted fields.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitReliefRequest(form);
      onSubmit(result);
    } catch (error) {
      if (error instanceof SubmitError && (error.code === 'REGISTRATION_CLOSED' || error.code === 'BATCH_FULL')) {
        onUnavailable(error.code === 'BATCH_FULL' ? 'full' : 'closed');
        return;
      }
      if (error instanceof SubmitError) {
        const fromServer: RequestErrors = {};
        // Errors for fields this form doesn't have are listed in the red box instead of being lost.
        const unmatched: string[] = [];
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          const key = SERVER_FIELD_TO_KEY[field];
          if (key) fromServer[key] = message;
          else unmatched.push(message);
        }
        setErrors(fromServer);
        setFormError(unmatched.length > 0 ? `${error.message} ${unmatched.join(' ')}` : error.message);
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const ticked = form.vulnerabilities.size;
  const priorityPreview = ticked === 0 ? 'Low' : ticked === 1 ? 'Medium' : 'High';

  return (
    <Modal onClose={onCancel} labelledBy="request-relief-title">
      <form
        noValidate
        onSubmit={handleSubmit}
        className="my-6 flex w-request flex-col rounded-feature bg-white pt-6.5 pr-11 pb-6.5 pl-11.5 font-display shadow-modal backdrop-blur-2xl"
      >
        <span className="-ml-2.75 flex h-9.75 w-57.75 shrink-0 items-center justify-center rounded-chip bg-status-dispatched/27 text-lg font-bold text-request-chip-ink">
          RESIDENT VERIFICATION
        </span>
        <h2 id="request-relief-title" className="mt-2.25 -ml-1.5 text-4xl leading-tight font-bold text-black">
          Request Relief Goods/ Queue Number
        </h2>
        <p className="-ml-0.5 text-lg text-request-muted">
          Please fill out your details to request relief goods and receive queue number.
        </p>
        <p className="mt-3 flex min-h-11.5 items-center rounded-field bg-request-note px-5.25 py-2 text-label text-request-note-ink">
          <span>
            <strong className="mr-1 font-bold">Note:</strong> Only one (1) representative per household is authorized to
            request relief goods.
          </span>
        </p>

        {/* Name: first, middle initial, last. All three together are checked for duplicates. */}
        <div className="mt-4 grid grid-cols-[1fr_6.5rem_1fr] items-start gap-x-2.25">
          <RequestField
            name="firstName"
            label="First Name"
            required
            placeholder="e.g., Juan"
            autoComplete="given-name"
            maxLength={50}
            value={form.firstName}
            onChange={(value) => setText('firstName', value)}
            onBlur={() => setError('firstName', validateFirstName(form.firstName))}
            error={errors.firstName}
          />
          <RequestField
            name="middleInitial"
            label="M.I."
            placeholder="D"
            autoComplete="additional-name"
            maxLength={2}
            value={form.middleInitial}
            onChange={(value) => setText('middleInitial', value.replace(/[^\p{L}.]/gu, '').toUpperCase())}
            onBlur={() => setError('middleInitial', validateMiddleInitial(form.middleInitial))}
            error={errors.middleInitial}
          />
          <RequestField
            name="lastName"
            label="Last Name"
            required
            placeholder="e.g., Dela Cruz"
            autoComplete="family-name"
            maxLength={50}
            value={form.lastName}
            onChange={(value) => setText('lastName', value)}
            onBlur={() => setError('lastName', validateLastName(form.lastName))}
            error={errors.lastName}
          />
        </div>
        {errors.name && (
          <p role="alert" className="mt-1.5 ml-2.5 text-sm leading-tight text-priority-high-border">
            {errors.name}
          </p>
        )}

        <div className="mt-6 grid grid-cols-3 items-start gap-x-2.25">
          <RequestField
            name="age"
            label="Age"
            required
            placeholder="e.g., 25"
            inputMode="numeric"
            maxLength={3}
            value={form.age}
            onChange={(value) => setText('age', value.replace(/\D/g, ''))}
            onBlur={() => setError('age', validateAge(form.age))}
            error={errors.age}
          />
          <RequestField
            name="contactNumber"
            label="Contact Number"
            placeholder="09XX-XXX-XXXX"
            inputMode="tel"
            autoComplete="tel"
            maxLength={16}
            value={form.contactNumber}
            onChange={(value) => setText('contactNumber', value.replace(/[^\d+\s-]/g, ''))}
            onBlur={() => setError('contactNumber', validateContactNumber(form.contactNumber))}
            error={errors.contactNumber}
          />
          <RequestField
            name="householdSize"
            label="Household Size"
            required
            placeholder="e.g., 4"
            inputMode="numeric"
            maxLength={2}
            value={form.householdSize}
            onChange={(value) => setText('householdSize', value.replace(/\D/g, ''))}
            onBlur={() => setError('householdSize', validateHouseholdSize(form.householdSize))}
            error={errors.householdSize}
          />
        </div>

        <p className="mt-4.75 flex items-baseline justify-between text-lg text-black">
          <span>
            Household Vulnerabilities <span className="text-request-optional">(Optional)</span>
          </span>
          <span className="text-sm text-request-muted">
            Priority: <b className="text-black">{priorityPreview}</b>
          </span>
        </p>
        <fieldset className="mt-3.5 grid min-h-45.5 grid-cols-2 rounded-tile border border-black/34 pt-4.75 pl-5">
          <legend className="sr-only">Household Vulnerabilities</legend>
          {VULNERABILITIES.map((option, index) => (
            <div key={option.id} className={index % 2 === 1 ? 'ml-6.5' : ''}>
              <VulnerabilityOption
                option={option}
                checked={form.vulnerabilities.has(option.id)}
                onChange={(checked) => toggleVulnerability(option.id, checked)}
                file={form.vulnerabilityFiles[option.id]}
                onFile={(file) => setVulnerabilityFile(option.id, file)}
                error={errors[`file-${option.id}`]}
              />
            </div>
          ))}
        </fieldset>

        <div className="mt-5">
          <ValidIdDropzone file={form.validId} onFile={setValidId} error={errors.validId} />
        </div>

        {formError && (
          <p role="alert" className="mt-4 rounded-field border border-priority-high-border bg-priority-high/40 px-4 py-2 text-base text-navy">
            {formError}
          </p>
        )}

        <div className="mt-7 flex shrink-0 items-center justify-end gap-5.25 border-t border-panel-grey pt-7 pr-3">
          <Button variant="plain" size="bare" onClick={onCancel} className="h-12 w-46.25 rounded-card border border-panel-grey text-lg font-bold text-black">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="darken"
            size="bare"
            disabled={submitting}
            className="h-12 w-46.25 rounded-card text-lg font-bold"
          >
            {submitting ? 'Submitting…' : 'Submit Request'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
