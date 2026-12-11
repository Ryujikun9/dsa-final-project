import { useId, useState } from 'react';
import { useEvacuationRouting } from '../../../features/evacuation/useEvacuationRouting';
import { Link } from 'react-router';
import arrowDownIcon from '../../../assets/records/arrow-down.svg';
import { AdminEvacuationCenterCard } from '../../../features/admin/evacuation/components/AdminEvacuationCenterCard';
import { useCenterPlans, withPlans } from '../../../lib/evacuationCenters';
import { useWithBase } from '../../../lib/routeBase';
import { hotlinesPath } from '../../../routes';
import { MobileEvacuationMap } from '../../features/evacuation/components/MobileEvacuationMap';

/** Mobile Admin Evacuation Plans: map with collapsible sheet containing admin-only Full toggles and capacity controls. */
export function MobileAdminEvacuationPage() {
  const { centers: routed, selectedId, select, userLocation, setUserLocation, focus } = useEvacuationRouting();
  const [open, setOpen] = useState(true);
  const listId = useId();
  const centers = withPlans(routed, useCenterPlans());
  const withBase = useWithBase();
  const fullCount = centers.filter((c) => c.isFull).length;

  return (
    <section aria-label="Admin evacuation map" className="relative flex-1 overflow-hidden">
      <MobileEvacuationMap
        centers={routed}
        onSelect={select}
        userLocation={userLocation}
        focus={focus}
        onPickLocation={setUserLocation}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-7 z-500 flex flex-col gap-3.25 pr-7 pl-8.5">
        <div className="pointer-events-auto flex justify-between">
          <p className="flex h-10 w-mobile-evac-pill items-center gap-3.5 rounded-xl border border-ink-soft/50 bg-card pl-3.5 text-sm font-bold text-ink-soft">
            <span aria-hidden className="size-3 rounded-full bg-you" />
            Your location
          </p>
          <Link
            to={withBase(hotlinesPath('police'))}
            className="flex h-10 w-mobile-evac-hotlines items-center justify-center rounded-xl bg-primary text-mobile-priority font-bold text-card shadow-mobile-button hover:brightness-110"
          >
            Emergency Hotlines
          </Link>
        </div>
        <div className="pointer-events-auto">
          <section className="rounded-slide bg-white shadow-mobile-sheet">
            <h2>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={listId}
                onClick={() => setOpen((value) => !value)}
                className="flex w-full cursor-pointer items-center justify-between py-3.5 pr-3.5 pl-4.5 text-base font-bold text-navy"
              >
                <span>
                  Manage Centers{' '}
                  <span className="ml-1 text-xs font-semibold text-danger">({fullCount} Full)</span>
                </span>
                <img src={arrowDownIcon} alt="" className={`size-6 transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>
            </h2>
            {open && (
              <ul id={listId} className="flex max-h-mobile-evac-list flex-col gap-3 overflow-y-auto pr-3 pb-4 pl-3.5">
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
            )}
          </section>
        </div>
      </div>
    </section>
  );
}
