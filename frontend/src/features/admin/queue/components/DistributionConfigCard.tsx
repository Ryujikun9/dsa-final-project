import calendarIcon from '../../../../assets/admin/queue/calendar-config.svg';
import dateIcon from '../../../../assets/admin/queue/calendar-filled.svg';
import locationIcon from '../../../../assets/admin/queue/location.svg';
import peopleIcon from '../../../../assets/admin/queue/people.svg';
import pencilIcon from '../../../../assets/admin/queue/pencil.svg';
import { NOT_SET, shortDate, type DistributionDto } from '../../../../services/adminQueue';

function ConfigItem({ icon, iconClass, label, value, bold = false }: { icon: string; iconClass: string; label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex gap-2.5">
      <img src={icon} alt="" className={`shrink-0 ${iconClass}`} />
      <div className="flex flex-col">
        <span className="text-base leading-tight text-black">{label}</span>
        <span className={`mt-1.5 text-lg leading-tight text-black ${bold ? 'font-bold' : ''}`}>{value}</span>
      </div>
    </div>
  );
}

/** "Distribution Configuration" panel (Figma 1769:14300): date, location and capacity, with Edit. */
export function DistributionConfigCard({ distribution }: { distribution: DistributionDto | null }) {
  const date = distribution ? shortDate(distribution.date) : 'No distribution yet';
  const location = distribution?.location?.trim() || NOT_SET;
  const capacity =
    distribution?.capacity != null ? `${distribution.capacity.toLocaleString('en-US')} Families` : NOT_SET;

  const handleEdit = () => {
    // TODO(unconnected): Edit has no design or action yet.
  };

  return (
    <section className="relative h-45.5 min-w-0 flex-678 rounded-[19px] border border-aq-config-border bg-aq-config">
      <img src={calendarIcon} alt="" className="absolute top-4.25 left-5.25 size-8.5" />
      <h2 className="absolute top-4.75 left-16.75 text-xl font-bold text-black">Distribution Configuration</h2>
      <button
        type="button"
        onClick={handleEdit}
        className="absolute top-4 right-9.75 flex h-8 w-15.25 cursor-pointer items-center gap-0.75 rounded-tile border border-aq-edit-border bg-donated-panel pl-1.75 text-sm text-primary transition hover:bg-aq-edit-border"
      >
        <img src={pencilIcon} alt="" className="size-4" />
        Edit
      </button>
      <span aria-hidden className="absolute top-15.75 right-6 left-6 h-px bg-aq-rule" />

      {/* Three columns under the rule (Location is widest), each item centered in its column. */}
      <div className="absolute inset-x-6 top-16 bottom-0 grid grid-cols-[0.9fr_auto_1.3fr_auto_0.9fr] items-center">
        <div className="flex justify-center px-2">
          <ConfigItem icon={dateIcon} iconClass="size-7" label="Distribution Date" value={date} bold />
        </div>
        <span aria-hidden className="h-20.75 w-px bg-aq-rule" />
        <div className="flex justify-center px-2">
          <ConfigItem icon={locationIcon} iconClass="size-7.25" label="Location" value={location} />
        </div>
        <span aria-hidden className="h-20.75 w-px bg-aq-rule" />
        <div className="flex justify-center px-2">
          <ConfigItem icon={peopleIcon} iconClass="-mt-0.5 size-8.5" label="Capacity" value={capacity} />
        </div>
      </div>
    </section>
  );
}
