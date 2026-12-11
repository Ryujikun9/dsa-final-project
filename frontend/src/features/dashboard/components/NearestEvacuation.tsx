import { Card } from '../../../components/Card';
import { useEvacuationCenters } from '../../../lib/evacuationCenters';
import { EvacuationStatusBadge } from '../../evacuation/components/EvacuationStatusBadge';

export function NearestEvacuation() {
  const centers = useEvacuationCenters();

  return (
    <Card title="Nearest evacuation" className="min-h-evac-panel" bodyClassName="px-5 pt-3.5 pb-3.5">
      <ul className="grid grid-cols-1 gap-2">
        {centers.map((center) => (
          <li
            key={center.id}
            className="flex min-h-11 items-center justify-between gap-3 rounded-tile border border-black/4 bg-surface px-3 py-2 shadow-inset-sm"
          >
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-sm leading-tight font-bold text-ink-soft">{center.name}</span>
              <span className="truncate text-xs leading-tight text-muted">
                {center.coverageArea} · {center.evacuees}/{center.capacity} evacuees
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-2.5">
              <EvacuationStatusBadge isFull={center.isFull} compact />
              <span className="text-sm font-bold text-primary tabular-nums">{center.distanceKm} km</span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
