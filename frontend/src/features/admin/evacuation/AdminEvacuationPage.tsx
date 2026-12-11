import { Link } from 'react-router';
import { useEvacuationCenters } from '../../../lib/evacuationCenters';
import { useWithBase } from '../../../lib/routeBase';
import { hotlinesPath } from '../../../routes';
import { EvacuationMap } from '../../evacuation/components/EvacuationMap';
import { useEvacuationRouting } from '../../evacuation/useEvacuationRouting';
import { AdminEvacuationCenterCard } from './components/AdminEvacuationCenterCard';

/** Admin Evacuation Plans: same map with admin-only controls to update evacuees, capacity, and Full status. */
export function AdminEvacuationPage() {
  const { centers: routed, selectedId, select, userLocation, setUserLocation, locate, focus } = useEvacuationRouting();
  const centers = useEvacuationCenters();
  const withBase = useWithBase();

  const fullCount = centers.filter((c) => c.isFull).length;
  const availableCount = centers.length - fullCount;

  return (
    <div className="flex gap-6 pt-16 pr-16 pb-16 pl-16.25">
      <EvacuationMap
        centers={routed}
        selectedId={selectedId}
        onSelect={select}
        userLocation={userLocation}
        focus={focus}
        onPickLocation={setUserLocation}
        onLocate={locate}
      />
      <div className="flex h-evac-h w-evac-side shrink-0 flex-col gap-5">
        <section className="flex min-h-0 flex-1 flex-col rounded-panel bg-white pt-4 pr-3 pb-4 pl-5 shadow-soft">
          <div className="flex items-center justify-between pr-2">
            <div>
              <h2 className="text-xl font-bold text-navy">Evacuation Centers</h2>
              <p className="text-xs text-muted">Admin controls · Updates reflect live for residents</p>
            </div>
            <span className="text-xs font-semibold">
              <span className="text-zone-safe">{availableCount} Open</span>
              {' · '}
              <span className="text-danger">{fullCount} Full</span>
            </span>
          </div>
          <ul className="mt-3.5 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-2">
            {centers.map((center) => (
              <li key={center.id}>
                <AdminEvacuationCenterCard
                  center={center}
                  selected={center.id === selectedId}
                  onSelect={() => select(center.id)}
                />
              </li>
            ))}
          </ul>
        </section>
        <Link
          to={withBase(hotlinesPath('police'))}
          className="flex h-15 shrink-0 items-center justify-center rounded-xl bg-primary text-base font-bold text-card hover:brightness-110"
        >
          Emergency Hotlines
        </Link>
      </div>
    </div>
  );
}
