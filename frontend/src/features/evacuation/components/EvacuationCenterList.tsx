import { useEvacuationCenters } from '../../../lib/evacuationCenters';
import { EvacuationCenterItem } from './EvacuationCenterItem';

interface EvacuationCenterListProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** White panel listing the evacuation centers (Figma 142:103). */
export function EvacuationCenterList({ selectedId, onSelect }: EvacuationCenterListProps) {
  const centers = useEvacuationCenters();
  const fullCount = centers.filter((c) => c.isFull).length;
  const availableCount = centers.length - fullCount;

  return (
    <section className="flex min-h-0 flex-1 flex-col rounded-panel bg-white pt-4 pr-3 pb-4 pl-6 shadow-soft">
      <div className="ml-1 flex items-center justify-between pr-2">
        <h2 className="text-xl font-bold text-navy">Evacuation Centers</h2>
        <span className="text-xs font-semibold text-ink-soft">
          <span className="text-zone-safe">{availableCount} Available</span>
          {' · '}
          <span className="text-danger">{fullCount} Full</span>
        </span>
      </div>
      <ul className="mt-4 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-2">
        {centers.map((center) => (
          <li key={center.id}>
            <EvacuationCenterItem center={center} selected={center.id === selectedId} onSelect={() => onSelect(center.id)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
