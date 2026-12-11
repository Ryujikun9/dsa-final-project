import { Link, useLocation } from 'react-router';
import { PageHeader } from '../../../components/PageHeader';
import { useWithBase } from '../../../lib/routeBase';
import { hotlinesPath } from '../../../routes';
import { EvacuationCenterList } from '../../evacuation/components/EvacuationCenterList';
import { EvacuationMap } from '../../evacuation/components/EvacuationMap';
import { useEvacuationRouting } from '../../evacuation/useEvacuationRouting';

/**
 * Admin Evacuation Plans: the admin folder's own copy of the public Evacuation Plans (flow screen 5),
 * routed under /admin so the admin top bar stays. Selecting a center highlights it and pans the map. Centers are ranked by
 * road distance (Dijkstra in the backend) from your location or a point you click on the map.
 */
export function AdminEvacuationPage() {
  const withBase = useWithBase();
  // Set when opened from the Incident Report's "Open Disaster Safeway" button; the draft is saved, so going back restores it.
  const returnTo = (useLocation().state as { returnTo?: string } | null)?.returnTo;
  const { centers, selectedId, select, userLocation, setUserLocation, locate, focus } = useEvacuationRouting();

  return (
    <>
      <PageHeader
        title="EVACUATION PLANS"
        subtitle="Evacuation centers, capacity, and planning zones for Barangay 1, Bacacay — find the nearest safe shelter."
      />
      <div className={`relative flex gap-section page-gutter pb-canvas-bottom ${returnTo ? 'pt-17' : 'pt-canvas-top'}`}>
        {returnTo && (
          <Link
            to={returnTo}
            className="absolute top-canvas-top left-page-x flex h-control-compact items-center gap-2 rounded-xl bg-primary px-compact-x type-button text-card shadow-raised hover:brightness-110"
          >
            <span aria-hidden="true">←</span> Back to Incident Report
          </Link>
        )}
        <EvacuationMap
          centers={centers}
          selectedId={selectedId}
          onSelect={select}
          userLocation={userLocation}
          focus={focus}
          onPickLocation={setUserLocation}
          onLocate={locate}
        />
        <div className="flex h-evac-h w-evac-side shrink-0 flex-col gap-5">
          <EvacuationCenterList centers={centers} selectedId={selectedId} onSelect={select} />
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
