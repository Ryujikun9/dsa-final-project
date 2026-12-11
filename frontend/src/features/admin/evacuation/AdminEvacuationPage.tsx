import { Link } from 'react-router';
import { PageHeader } from '../../../components/PageHeader';
import { useCenterPlans, withPlans } from '../../../lib/evacuationCenters';
import { useWithBase } from '../../../lib/routeBase';
import { hotlinesPath } from '../../../routes';
import { EvacuationMap } from '../../evacuation/components/EvacuationMap';
import { useEvacuationRouting } from '../../evacuation/useEvacuationRouting';
import { AdminEvacuationCenterCard } from './components/AdminEvacuationCenterCard';

/** Admin Evacuation Plans: the public map, with admin-only controls for evacuees, capacity and Full status. */
export function AdminEvacuationPage() {
  const withBase = useWithBase();
  const { centers: routed, selectedId, select, userLocation, setUserLocation, locate, focus } = useEvacuationRouting();
  const centers = withPlans(routed, useCenterPlans());
  const fullCount = centers.filter((c) => c.isFull).length;
  const availableCount = centers.length - fullCount;

  return (
    <>
      <PageHeader
        title="EVACUATION PLANS"
        subtitle="Update evacuees, capacity and Full status. Residents see the changes right away."
      />
      <div className="flex gap-section page-gutter pt-canvas-top pb-canvas-bottom">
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
          <section className="flex min-h-0 flex-1 flex-col gap-3 rounded-panel bg-white p-card shadow-soft">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="type-card-title text-navy">Evacuation Centers</h2>
                <p className="type-caption text-muted">Admin controls · Updates reflect live for residents</p>
              </div>
              <span className="type-caption font-semibold">
                <span className="text-zone-safe">{availableCount} Open</span>
                {' · '}
                <span className="text-danger">{fullCount} Full</span>
              </span>
            </div>
            <ul className="flex min-h-0 flex-1 flex-col gap-row-gap overflow-y-auto pr-1">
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
            className="flex h-15 shrink-0 items-center justify-center rounded-xl bg-primary text-body font-bold text-card hover:brightness-110"
          >
            Emergency Hotlines
          </Link>
        </div>
      </div>
    </>
  );
}
