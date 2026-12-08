import homeIcon from '../../../../assets/evacuation/home.svg';
import { AmenityIcons } from '../../../../features/evacuation/components/AmenityIcons';
import type { EvacuationCenter } from '../../../../types/dashboard';

interface MobileEvacuationCenterItemProps {
  center: EvacuationCenter;
  selected: boolean;
  onSelect: () => void;
}

/** Selectable evacuation center row. Tapping it pans the map, like desktop. */
export function MobileEvacuationCenterItem({ center, selected, onSelect }: MobileEvacuationCenterItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex w-full cursor-pointer gap-4 rounded-xl px-1 py-1.5 text-left text-ink-soft transition-colors ${
        selected ? 'bg-primary/10' : 'hover:bg-surface'
      }`}
    >
      <img src={homeIcon} alt="" className="size-8 shrink-0" />
      <span className="flex flex-col">
        <span className="text-sm font-bold">{center.name}</span>
        <span className="mt-1.5 text-mobile-ticket-detail">
          {center.address} · {center.distanceKm.toFixed(center.distanceKm < 1 ? 2 : 1)} km
        </span>
        <span className="mt-3">
          <AmenityIcons amenities={center.amenities} />
        </span>
      </span>
    </button>
  );
}
