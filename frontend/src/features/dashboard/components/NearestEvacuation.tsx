import { Card } from '../../../components/Card';
import { NEAREST_EVACUATION } from '../../../data/dashboard';

export function NearestEvacuation() {
  return (
    <Card title="Nearest evacuation" className="min-h-evac-panel" bodyClassName="px-5 pt-3.5 pb-3.5">
      <ul className="grid grid-cols-2 gap-x-2.75 gap-y-1.25">
        {NEAREST_EVACUATION.map((center) => (
          <li
            key={center.id}
            className="flex min-h-11 items-center justify-between gap-3 rounded-tile border border-black/4 bg-surface py-1.5 pr-4.5 pl-2.5 shadow-inset-sm"
          >
            <span className="flex min-w-0 flex-col">
              <span className="text-sm leading-tight font-bold text-ink-soft">{center.name}</span>
              <span className="text-sm leading-tight text-muted">{center.address}</span>
            </span>
            <span className="shrink-0 text-lg font-bold text-primary">{center.distanceKm} km</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
