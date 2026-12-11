import type { RoutedCenter } from '../../../types/evacuation';
import { EvacuationCenterItem } from './EvacuationCenterItem';

interface EvacuationCenterListProps {
  centers: readonly RoutedCenter[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** White panel listing the evacuation centers, nearest first (Figma 142:103). */
export function EvacuationCenterList({ centers, selectedId, onSelect }: EvacuationCenterListProps) {
  const fullCount = centers.filter((c) => c.isFull).length;

  return (
    <section className="flex min-h-0 flex-1 flex-col rounded-panel bg-white pt-4 pr-3 pl-6 shadow-soft">
      <div className="ml-1 flex items-center justify-between pr-2">
        <h2 className="text-xl font-bold text-navy">Evacuation Centers</h2>
        <span className="text-xs font-semibold text-danger">{fullCount} Full</span>
      </div>
      <ul className="mt-5 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-2">
        {centers.map((center) => (
          <li key={center.id}>
            <EvacuationCenterItem center={center} selected={center.id === selectedId} onSelect={() => onSelect(center.id)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
