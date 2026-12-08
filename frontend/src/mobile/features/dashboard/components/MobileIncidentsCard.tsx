import { Card } from '../../../../components/Card';
import { INCIDENTS } from '../../../../data/dashboard';
import { MOBILE_LIST_ITEM } from './listItemStyles';

/** Incidents card (Figma Card / Incidents 1710:14904): incident type and count. */
export function MobileIncidentsCard() {
  return (
    <Card title="Incidents" variant="mobile" bodyClassName="p-4">
      <ul className="flex flex-col gap-2">
        {INCIDENTS.map((incident) => (
          <li
            key={incident.id}
            className={`flex min-h-14 items-center justify-between px-4 text-base font-bold text-ink ${MOBILE_LIST_ITEM}`}
          >
            <span>{incident.label}</span>
            <span className="tabular-nums">{incident.count}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
