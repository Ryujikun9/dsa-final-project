import { useState } from 'react';
import { HOUSEHOLD_REQUESTS, type ClaimStatus, type HouseholdRequest } from '../../../data/admin/queue';
import { setReliefBannerActive, useReliefBannerActive } from '../../../lib/reliefBanner';
import { MobileHouseholdSheet } from './components/MobileHouseholdSheet';
import {
  MobileDistributionConfigCard,
  MobilePriorityStatCard,
  MobileQueueOverviewCard,
} from './components/MobileQueueSummary';
import { MobileRequestHistory } from './components/MobileRequestHistory';

/** Smaller "Activate Relief Goods Banner" switch: same behaviour as desktop (red dot off, green on). */
function MobileReliefBannerToggle() {
  const active = useReliefBannerActive();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      onClick={() => setReliefBannerActive(!active)}
      className="flex h-7.75 shrink-0 cursor-pointer items-center gap-1.5 rounded-[12px] bg-ink px-2.5 text-xs font-bold whitespace-nowrap text-white transition hover:brightness-125"
    >
      <span aria-hidden className={`size-3 rounded-full transition-colors ${active ? 'bg-success' : 'bg-danger'}`} />
      Activate Relief Goods Banner
    </button>
  );
}

/**
 * Mobile admin Relief Goods Distribution (Figma 1789:16359). Same features as the desktop admin queue:
 * the banner switch, distribution settings, the queue overview, totals per priority and the request history,
 * whose View Details menu opens Household Details or marks the request as claimed.
 */
export function MobileAdminQueuePage() {
  const [markedIds, setMarkedIds] = useState<ReadonlySet<number>>(new Set());
  const [detailsId, setDetailsId] = useState<number | null>(null);

  const statusOf = (request: HouseholdRequest): ClaimStatus => (markedIds.has(request.id) ? 'claimed' : request.status);
  const markClaimed = (id: number) => setMarkedIds((current) => new Set(current).add(id));
  const newlyClaimed = HOUSEHOLD_REQUESTS.filter((request) => request.status === 'unclaimed' && markedIds.has(request.id)).length;
  const details = HOUSEHOLD_REQUESTS.find((request) => request.id === detailsId);

  return (
    <div className="flex flex-col bg-white px-4 pt-3.75 pb-8 font-sans">
      <h1 className="pl-2 text-[27px] leading-9 font-bold text-black">Relief Goods Distribution</h1>
      <p className="pl-2 text-inv-name text-black">Monitor and manage relief distribution activities.</p>
      <div className="mt-3.5 flex justify-end">
        <MobileReliefBannerToggle />
      </div>

      <div className="mt-3.5 flex flex-col gap-3.25">
        <MobileDistributionConfigCard />
        <MobileQueueOverviewCard />
      </div>
      <div className="mt-3 flex flex-col gap-3.5">
        <MobilePriorityStatCard priority="high" />
        <MobilePriorityStatCard priority="mid" />
        <MobilePriorityStatCard priority="low" />
      </div>

      <div className="mt-5">
        <MobileRequestHistory
          statusOf={statusOf}
          newlyClaimed={newlyClaimed}
          onMarkClaimed={markClaimed}
          onOpenDetails={setDetailsId}
        />
      </div>

      {details && (
        <MobileHouseholdSheet
          request={details}
          status={statusOf(details)}
          onMarkClaimed={() => markClaimed(details.id)}
          onClose={() => setDetailsId(null)}
        />
      )}
    </div>
  );
}
