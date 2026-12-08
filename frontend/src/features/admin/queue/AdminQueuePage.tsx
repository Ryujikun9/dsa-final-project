import { useState } from 'react';
import { HOUSEHOLD_REQUESTS, type ClaimStatus, type HouseholdRequest } from '../../../data/admin/queue';
import { DistributionConfigCard } from './components/DistributionConfigCard';
import { HouseholdDetailsPopup } from './components/HouseholdDetailsPopup';
import { HouseholdRequestTable } from './components/HouseholdRequestTable';
import { PriorityStatCard } from './components/PriorityStatCard';
import { QueueOverviewCard } from './components/QueueOverviewCard';
import { ReliefBannerToggle } from './components/ReliefBannerToggle';

/**
 * Admin Queue, Relief Goods Distribution (Figma 895:5101): distribution settings, the queue overview,
 * approved totals per priority, and the household request table with its date range calendar.
 * Rows marked as claimed and the open Household Details popup live here, so the popup covers the whole page.
 */
export function AdminQueuePage() {
  const [markedIds, setMarkedIds] = useState<ReadonlySet<number>>(new Set());
  const [detailsId, setDetailsId] = useState<number | null>(null);

  const statusOf = (request: HouseholdRequest): ClaimStatus => (markedIds.has(request.id) ? 'claimed' : request.status);
  const markClaimed = (id: number) => setMarkedIds((current) => new Set(current).add(id));
  const newlyClaimed = HOUSEHOLD_REQUESTS.filter((request) => request.status === 'unclaimed' && markedIds.has(request.id)).length;
  const details = HOUSEHOLD_REQUESTS.find((request) => request.id === detailsId);

  return (
    <div className="min-h-full bg-white pt-6.25 pr-6.25 pb-10.75 pl-8.25">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-aq-title leading-12 font-bold text-black">Relief Goods Distribution</h1>
          <p className="mt-0.5 pl-0.5 text-xl text-black">Monitor and manage relief distribution activities.</p>
        </div>
        <div className="mt-2.25">
          <ReliefBannerToggle />
        </div>
      </div>

      <div className="mt-3.75 ml-1.25 flex gap-4.5">
        <DistributionConfigCard />
        <QueueOverviewCard />
      </div>

      <div className="mt-6 ml-1.25 grid grid-cols-3 gap-3">
        <PriorityStatCard priority="high" />
        <PriorityStatCard priority="mid" />
        <PriorityStatCard priority="low" />
      </div>

      <div className="mt-3.75">
        <HouseholdRequestTable
          statusOf={statusOf}
          newlyClaimed={newlyClaimed}
          onMarkClaimed={markClaimed}
          onOpenDetails={setDetailsId}
        />
      </div>

      {details && (
        <HouseholdDetailsPopup
          request={details}
          status={statusOf(details)}
          onMarkClaimed={() => markClaimed(details.id)}
          onClose={() => setDetailsId(null)}
        />
      )}
    </div>
  );
}
