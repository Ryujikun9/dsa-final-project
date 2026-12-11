import calendarIcon from '../../../../assets/admin/queue/calendar-config.svg';
import dateIcon from '../../../../assets/admin/queue/calendar-filled.svg';
import locationIcon from '../../../../assets/admin/queue/location.svg';
import peopleIcon from '../../../../assets/admin/queue/people.svg';
import pencilIcon from '../../../../assets/admin/queue/pencil.svg';
import { useState } from 'react';
import { NOT_SET, shortDate, timeLabel, type DistributionDto } from '../../../../services/adminQueue';
import { DistributionConfigModal } from './DistributionConfigModal';

function ConfigItem({
  icon,
  iconClass,
  label,
  value,
  note,
  noteWarn = false,
  bold = false,
}: {
  icon: string;
  iconClass: string;
  label: string;
  value: string;
  note?: string | null;
  noteWarn?: boolean;
  bold?: boolean;
}) {
  return (
    <div className="flex gap-2.5">
      <img src={icon} alt="" className={`shrink-0 ${iconClass}`} />
      <div className="flex flex-col">
        <span className="text-body leading-tight text-black">{label}</span>
        <span className={`mt-1.5 text-card-title leading-tight text-black ${bold ? 'font-bold' : ''}`}>{value}</span>
        {note && <span className={`mt-1 text-subtitle leading-tight ${noteWarn ? 'font-bold text-aq-high-title' : 'text-black/70'}`}>{note}</span>}
      </div>
    </div>
  );
}

/**
 * "Distribution Configuration" panel (Figma 1769:14300): the current batch's date and time, site and capacity,
 * plus the inventory bundle it gives out and how many are ready.
 * Edit opens a form; the values set the Schedule and Site households see, and capacity limits registrations.
 */
export function DistributionConfigCard({ distribution, onSaved }: { distribution: DistributionDto | null; onSaved: () => void }) {
  const [editing, setEditing] = useState(false);
  const date = distribution ? shortDate(distribution.date) : 'Loading…';
  const time = distribution?.time ? timeLabel(distribution.time) : null;
  const location = distribution?.location?.trim() || NOT_SET;
  // `?? 0` / `?? 1` keep the card working even if an older backend leaves these fields out.
  const registered = distribution?.registered ?? 0;
  const batchNumber = distribution?.batchNumber ?? 1;
  const capacity =
    distribution?.capacity != null
      ? `${registered.toLocaleString('en-US')} / ${distribution.capacity.toLocaleString('en-US')} Families`
      : NOT_SET;

  // Inventory link: which bundle this batch gives out and how many are still ready.
  const bundleNote = !distribution
    ? null
    : distribution.bundleName
      ? `${distribution.bundleName} · ${(distribution.bundleReady ?? 0).toLocaleString('en-US')} ready`
      : 'No relief bundle chosen. Click Edit.';
  const bundleWarn = !!distribution && (!distribution.bundleName || (distribution.bundleReady ?? 0) === 0);

  const handleEdit = () => {
    if (distribution) setEditing(true);
  };

  return (
    <>
    <section className="relative h-45.5 min-w-0 flex-678 rounded-[19px] border border-aq-config-border bg-aq-config">
      <img src={calendarIcon} alt="" className="absolute top-4.25 left-5.25 size-8.5" />
      <h2 className="absolute top-4.75 left-16.75 flex items-center gap-3 text-card-title font-bold text-black">
        Distribution Configuration
        {distribution && (
          <span
            className={`rounded-full px-2.5 py-0.5 text-subtitle font-bold ${
              distribution.active ? (distribution.full ? 'bg-aq-mid text-aq-mid-ink' : 'bg-aq-claimed text-aq-claimed-ink') : 'bg-aq-unclaimed text-black'
            }`}
          >
            Batch {String(batchNumber).padStart(2, '0')} · {distribution.active ? (distribution.full ? 'Full' : 'Open') : 'Closed'}
          </span>
        )}
      </h2>
      <button
        type="button"
        onClick={handleEdit}
        className="absolute top-4 right-9.75 flex h-8 w-15.25 cursor-pointer items-center gap-0.75 rounded-tile border border-aq-edit-border bg-donated-panel pl-1.75 text-subtitle text-primary transition hover:bg-aq-edit-border"
      >
        <img src={pencilIcon} alt="" className="size-4" />
        Edit
      </button>
      <span aria-hidden className="absolute top-15.75 right-6 left-6 h-px bg-aq-rule" />

      {/* Three columns under the rule (Location is widest), each item centered in its column. */}
      <div className="absolute inset-x-6 top-16 bottom-0 grid grid-cols-[0.9fr_auto_1.3fr_auto_0.9fr] items-center">
        <div className="flex justify-center px-2">
          <ConfigItem icon={dateIcon} iconClass="size-7" label="Distribution Date" value={time ? `${date} · ${time}` : date} bold />
        </div>
        <span aria-hidden className="h-20.75 w-px bg-aq-rule" />
        <div className="flex justify-center px-2">
          <ConfigItem icon={locationIcon} iconClass="size-7.25" label="Location" value={location} />
        </div>
        <span aria-hidden className="h-20.75 w-px bg-aq-rule" />
        <div className="flex justify-center px-2">
          <ConfigItem icon={peopleIcon} iconClass="-mt-0.5 size-8.5" label="Capacity" value={capacity} note={bundleNote} noteWarn={bundleWarn} />
        </div>
      </div>
    </section>
      {editing && distribution && (
        <DistributionConfigModal distribution={distribution} onSaved={onSaved} onClose={() => setEditing(false)} />
      )}
    </>
  );
}
