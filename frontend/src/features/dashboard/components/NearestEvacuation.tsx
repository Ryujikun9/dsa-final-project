import { Card } from '../../../components/Card';
import { useEvacuationCenters } from '../../../lib/evacuationCenters';
import { EvacuationStatusBadge } from '../../evacuation/components/EvacuationStatusBadge';

export function NearestEvacuation() {
  const centers = useEvacuationCenters();

  return (
    <Card title="Nearest evacuation" className="min-h-evac-panel" bodyClassName="px-5 pt-3.5 pb-3.5">
      <ul className="grid grid-cols-2 gap-x-2.75 gap-y-1.25">
        {centers.map((center) => (
          <li
            key={center.id}
            className="flex min-h-11 items-center justify-between gap-3 rounded-tile border border-black/4 bg-surface py-1.5 pr-4.5 pl-2.5 shadow-inset-sm"
          >
            <span className="flex min-w-0 flex-col">
              <span className="text-sm leading-tight font-bold text-ink-soft">{center.name}</span>
              <span className="text-sm leading-tight text-muted">{center.address}</span>
            </span>
            <span className="flex shrink-0 items-center gap-2.5">
              <EvacuationStatusBadge isFull={center.isFull} compact />
              <span className="text-lg font-bold text-primary">{center.distanceKm} km</span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
