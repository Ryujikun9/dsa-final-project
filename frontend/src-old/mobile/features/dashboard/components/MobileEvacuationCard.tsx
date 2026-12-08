import { Card } from '../../../../components/Card';
import { NEAREST_EVACUATION } from '../../../../data/dashboard';
import { MOBILE_LIST_ITEM } from './listItemStyles';

/** Nearest Evacuation card (Figma Card / Nearest evacuation 1710:14883). Entries have no detail screen. */
export function MobileEvacuationCard() {
  return (
    <Card title="Nearest evacuation" variant="mobile" bodyClassName="p-4">
      <ul className="flex flex-col gap-2.5">
        {NEAREST_EVACUATION.map((center) => (
          <li key={center.id} className={`flex min-h-16 items-center gap-3 px-4 py-1.75 ${MOBILE_LIST_ITEM}`}>
            <span className="flex min-w-0 flex-1 flex-col text-base">
              <span className="font-bold text-ink-soft">{center.name}</span>
              <span className="text-muted">{center.address}</span>
            </span>
            <span className="shrink-0 text-base font-bold text-primary">{center.distanceKm} km</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
