import calendarIcon from '../../../../assets/admin/queue/calendar-config.svg';
import dateIcon from '../../../../assets/admin/queue/calendar-filled.svg';
import locationIcon from '../../../../assets/admin/queue/location.svg';
import peopleIcon from '../../../../assets/admin/queue/people.svg';
import pencilIcon from '../../../../assets/admin/queue/pencil.svg';
import { DISTRIBUTION_CONFIG } from '../../../../data/admin/queue';

function ConfigItem({ icon, iconClass, label, value, bold = false }: { icon: string; iconClass: string; label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex gap-2">
      <img src={icon} alt="" className={`shrink-0 ${iconClass}`} />
      <div className="flex flex-col pt-1">
        <span className="text-caption leading-none text-black">{label}</span>
        <span className={`mt-2 leading-tight text-black ${bold ? 'text-sm font-bold' : 'text-caption'}`}>{value}</span>
      </div>
    </div>
  );
}

/** "Distribution Configuration" panel (Figma 1769:14300): date, location and capacity, with Edit. */
export function DistributionConfigCard() {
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

      <div className="absolute top-20.5 left-8.75 flex">
        <div className="w-49.5">
          <ConfigItem icon={dateIcon} iconClass="size-6" label="Distribution Date" value={DISTRIBUTION_CONFIG.date} bold />
        </div>
        <span aria-hidden className="-mt-0.75 h-20.75 w-px bg-aq-rule" />
        <div className="w-52 pl-2.75">
          <ConfigItem icon={locationIcon} iconClass="size-6.25" label="Location" value={DISTRIBUTION_CONFIG.location} />
        </div>
        <span aria-hidden className="-mt-0.75 h-20.75 w-px bg-aq-rule" />
        <div className="pl-3.75">
          <ConfigItem icon={peopleIcon} iconClass="-mt-0.75 size-7.5" label="Capacity" value={DISTRIBUTION_CONFIG.capacity} />
        </div>
      </div>
    </section>
  );
}
