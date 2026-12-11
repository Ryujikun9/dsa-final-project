import { useState, type FormEvent } from 'react';
import { Modal } from '../../../../../components/Modal';
import { ApiError } from '../../../../../services/api';
import { saveBatchConfig, type DistributionDto } from '../../../../../services/adminQueue';
import { ModalHeader } from './ModalHeader';

const TITLE_ID = 'rq-edit-stock-title';

type Field = 'date' | 'time' | 'location' | 'capacity';

interface EditStockScheduleModalProps {
  distribution: DistributionDto;
  /** Packs already handed out in this batch; Remaining = Total − claimed. */
  claimed: number;
  onSaved: () => void;
  onClose: () => void;
}

const todayIso = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

/**
 * Edit Stock & Schedule (Figma 2252:17518): distribution date and time, location, and the batch's
 * total relief packs. Remaining packs follow from the total minus packs claimed, so that box is read-only.
 * Checked here and again on the server; date, time and location are what households see in the public queue.
 */
export function EditStockScheduleModal({ distribution, claimed, onSaved, onClose }: EditStockScheduleModalProps) {
  const registered = distribution.registered ?? 0;
  const [date, setDate] = useState(distribution.date ?? '');
  const [time, setTime] = useState(distribution.time ? distribution.time.slice(0, 5) : '');
  const [location, setLocation] = useState(distribution.location ?? '');
  const [capacity, setCapacity] = useState(distribution.capacity != null ? String(distribution.capacity) : '');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const total = Number(capacity);
  const remaining = capacity.trim() && Number.isFinite(total) ? Math.max(0, total - claimed) : '';

  const validate = () => {
    const found: Partial<Record<Field, string>> = {};
    if (!date) found.date = 'Distribution date is required.';
    if (time && !/^\d{2}:\d{2}$/.test(time)) found.time = 'Enter a valid time.';
    const site = location.trim();
    if (!site) found.location = 'Location is required.';
    else if (site.length > 120) found.location = 'Location must be 120 characters or fewer.';
    if (!capacity.trim()) found.capacity = 'Total relief packs is required.';
    else if (!/^\d+$/.test(capacity.trim()) || total < 1 || total > 100_000) found.capacity = 'Enter a whole number from 1 to 100,000.';
    else if (total < registered) found.capacity = `${registered} households are registered in this batch, so the total can't be lower.`;
    return found;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>, close: () => void) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) return;
    setSaving(true);
    try {
      await saveBatchConfig({ date, time, location: location.trim(), capacity: total, bundleId: distribution.bundleId ?? 0 });
      onSaved();
      close();
    } catch (error) {
      const body = (error instanceof ApiError ? error.body : null) as { message?: string; errors?: Partial<Record<Field, string>> } | null;
      setErrors(body?.errors ?? {});
      setFormError(body?.message ?? "Couldn't save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const box = (field?: Field) =>
    `mt-2 h-10.25 w-full rounded-[10px] border-[0.5px] bg-rq-field px-4 font-heading text-button font-medium text-navy outline-none focus:border-primary ${
      field && errors[field] ? 'border-aq-high-title' : 'border-rq-field-border'
    }`;
  const label = 'flex flex-col font-heading text-label font-medium text-navy';
  const message = (field: Field) =>
    errors[field] && (
      <span role="alert" className="mt-1 text-caption text-aq-high-title">
        {errors[field]}
      </span>
    );

  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} contained closeOnBackdrop tinted>
      {(close) => (
        <form
          noValidate
          onSubmit={(event) => void handleSubmit(event, close)}
          className="w-122.5 rounded-[21px] bg-white shadow-raised"
        >
          <ModalHeader id={TITLE_ID} title="Edit Stock & Schedule" subtitle="Update relief pack, stock, distribution date & location" onClose={close} />
          <div className="grid grid-cols-2 gap-x-3.75 gap-y-4 px-9 pt-7">
            <label className={label}>
              Distribution Date
              <input type="date" min={todayIso()} value={date} onChange={(e) => setDate(e.target.value)} className={box('date')} />
              {message('date')}
            </label>
            <label className={label}>
              Distribution Time
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={box('time')} />
              {message('time')}
            </label>
            <label className={`col-span-2 ${label}`}>
              Location
              <input
                type="text"
                maxLength={120}
                placeholder="e.g. Brgy. Covered Court"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={box('location')}
              />
              {message('location')}
            </label>
            <label className={label}>
              Remaining Relief Packs
              <input type="text" readOnly tabIndex={-1} value={remaining} aria-describedby="rq-remaining-hint" className={`${box()} cursor-default`} />
              <span id="rq-remaining-hint" className="mt-1 text-caption text-rq-cancel-ink">
                Total minus {claimed} claimed
              </span>
            </label>
            <label className={label}>
              Total Relief Packs
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value.replace(/\D/g, ''))}
                className={box('capacity')}
              />
              {message('capacity')}
            </label>
          </div>

          {formError && (
            <p role="alert" className="mx-9 mt-4 rounded-md border border-aq-high-border bg-aq-high/40 px-3 py-2 text-subtitle text-black">
              {formError}
            </p>
          )}

          <footer className="flex justify-end gap-2 px-9 pt-6 pb-7">
            <button
              type="button"
              onClick={close}
              className="h-8.75 cursor-pointer rounded-[10px] border-[0.5px] border-rq-view-border bg-rq-cancel px-3.5 font-body text-button font-normal text-rq-cancel-ink transition-colors hover:bg-rq-skip-hover hover:text-rq-cancel-ink-hover"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-8.75 w-30 cursor-pointer rounded-[10px] bg-navy font-body text-button font-normal text-white transition-colors hover:bg-rq-hover disabled:cursor-wait disabled:opacity-70"
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </footer>
        </form>
      )}
    </Modal>
  );
}
