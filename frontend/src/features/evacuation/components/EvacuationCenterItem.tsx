import homeIcon from '../../../assets/evacuation/home.svg';
import type { EvacuationCenter } from '../../../types/dashboard';
import { AmenityIcons } from './AmenityIcons';

interface EvacuationCenterItemProps {
  center: EvacuationCenter;
  selected: boolean;
  onSelect: () => void;
}

/** Selectable evacuation center row. There is no detail screen (flow doc, screen 5). */
export function EvacuationCenterItem({ center, selected, onSelect }: EvacuationCenterItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex w-full cursor-pointer gap-4 rounded-xl px-2 py-2 text-left text-ink-soft transition-colors ${
        selected ? 'bg-primary/10' : 'hover:bg-surface'
      }`}
    >
      <img src={homeIcon} alt="" className="size-8 shrink-0" />
      <span className="flex flex-col gap-1.5">
        <span className="text-base font-bold">{center.name}</span>
        <span className="text-label leading-none">
          {center.address} · {center.distanceKm.toFixed(center.distanceKm < 1 ? 2 : 1)} km
        </span>
        <span className="mt-1.5">
          <AmenityIcons amenities={center.amenities} />
        </span>
      </span>
    </button>
  );
}
