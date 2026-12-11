import { Card } from '../../../components/Card';
import { NEAREST_EVACUATION } from '../../../data/dashboard';

export function NearestEvacuation() {
  return (
    <Card title="Nearest evacuation" className="min-h-evac-panel" bodyClassName="p-card">
      <ul className="grid grid-cols-2 gap-row-gap">
        {NEAREST_EVACUATION.map((center) => (
          <li
            key={center.id}
            className="flex items-center justify-between gap-3 rounded-tile border border-black/4 bg-surface px-row-x py-2 shadow-inset-sm"
          >
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="type-row-title font-bold text-ink-soft">{center.name}</span>
              <span className="type-caption text-muted">{center.address}</span>
            </span>
            <span className="shrink-0 font-heading text-card-title text-primary tabular-nums">{center.distanceKm} km</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
