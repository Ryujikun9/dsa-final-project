import { useState } from 'react';
import type { ClaimStatus, HouseholdRequest } from '../../../data/admin/queue';
import { DistributionConfigCard } from './components/DistributionConfigCard';
import { HouseholdDetailsPopup } from './components/HouseholdDetailsPopup';
import { HouseholdRequestTable } from './components/HouseholdRequestTable';
import { PriorityStatCard } from './components/PriorityStatCard';
import { QueueOverviewCard } from './components/QueueOverviewCard';
import { ReliefBannerToggle } from './components/ReliefBannerToggle';
import { ManageSponsorsModal } from '../sponsors/ManageSponsorsModal';
import { useAdminQueue } from './useAdminQueue';
import { batchLabel, releasedLabel } from '../../../services/adminQueue';

/**
 * Admin Queue, Relief Goods Distribution (Figma 895:5101): distribution settings, the queue overview,
 * totals per priority, and the household request table with its date range calendar.
 * Everything comes from /api/admin/relief-queue and refreshes every 15 s.
 * Mark as Claimed is saved to the backend, so the public Now Serving card moves on too.
 */
export function AdminQueuePage() {
  const { overview, batches, requests, state, reload, markClaimed, claimError, viewBatch, setViewBatch } = useAdminQueue();
  const [detailsId, setDetailsId] = useState<number | null>(null);
  const [managingSponsors, setManagingSponsors] = useState(false);

  const statusOf = (request: HouseholdRequest): ClaimStatus => request.status;
  const details = requests.find((request) => request.id === detailsId);
  // Viewing a past batch: the priority cards count that batch's requests; otherwise the live totals.
  const totals =
    viewBatch != null
      ? {
          high: requests.filter((r) => r.priority === 'high').length,
          mid: requests.filter((r) => r.priority === 'mid').length,
          low: requests.filter((r) => r.priority === 'low').length,
        }
      : (overview?.priorityTotals ?? { high: 0, mid: 0, low: 0 });
  const viewed = viewBatch != null ? batches.find((b) => b.batchNumber === viewBatch) : undefined;
  const viewedReleased = viewed ? releasedLabel(viewed.openedAt) : null;

  return (
    <div className="min-h-full bg-white pt-6.25 pr-6.25 pb-10.75 pl-8.25">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-aq-title leading-12 font-bold text-black">Relief Goods Distribution</h1>
          <p className="mt-0.5 pl-0.5 text-xl text-black">Monitor and manage relief distribution activities.</p>
        </div>
        <div className="mt-2.25 flex items-start gap-3">
          <button
            type="button"
            onClick={() => setManagingSponsors(true)}
            className="flex h-13.5 shrink-0 cursor-pointer items-center rounded-[20px] border-2 border-ink bg-white px-6 text-aq-toggle font-bold whitespace-nowrap text-ink transition hover:bg-surface"
          >
            Manage Sponsors
          </button>
          <ReliefBannerToggle onChanged={reload} />
        </div>
      </div>

      {(state === 'error' || claimError) && (
        <p role="alert" className="mt-3 ml-1.25 rounded-md border border-aq-high-border bg-aq-high/40 px-4 py-2 text-base text-black">
          {claimError ?? "Couldn't reach the server, so the numbers below may be out of date."}{' '}
          <button type="button" onClick={reload} className="cursor-pointer font-bold text-primary hover:underline">
            Try again
          </button>
        </p>
      )}

      <div className="mt-3.75 ml-1.25 flex gap-4.5">
        <DistributionConfigCard distribution={overview?.distribution ?? null} onSaved={reload} />
        <QueueOverviewCard serving={overview?.serving ?? null} next={overview?.next ?? null} />
      </div>

      <div className="mt-6 ml-1.25 grid grid-cols-3 gap-3">
        <PriorityStatCard priority="high" total={totals.high} />
        <PriorityStatCard priority="mid" total={totals.mid} />
        <PriorityStatCard priority="low" total={totals.low} />
      </div>

      {viewBatch != null && (
        <p className="mt-3.75 flex items-center justify-between rounded-md border border-aq-overview-border bg-aq-tab px-4 py-2.5 text-lg text-black">
          <span>
            Viewing history: <b>{batchLabel(viewBatch)}</b>
            {viewedReleased ? `, released ${viewedReleased}` : ''}
            {viewed ? ` · ${viewed.active ? 'open now' : viewed.openedAt ? 'closed' : 'not released yet'}` : ''}. Claimed
            records that were cleared are shown here too.
          </span>
          <button type="button" onClick={() => setViewBatch(null)} className="cursor-pointer font-bold text-primary hover:underline">
            Back to current queue
          </button>
        </p>
      )}

      <div className="mt-3.75">
        <HouseholdRequestTable
          batches={batches}
          viewBatch={viewBatch}
          onViewBatch={setViewBatch}
          requests={requests}
          statusOf={statusOf}
          onMarkClaimed={(id) => void markClaimed(id)}
          onOpenDetails={setDetailsId}
          emptyMessage={state === 'loading' ? 'Loading requests…' : state === 'error' && requests.length === 0 ? "Couldn't load requests." : undefined}
        />
      </div>

      {managingSponsors && <ManageSponsorsModal onClose={() => setManagingSponsors(false)} />}

      {details && (
        <HouseholdDetailsPopup
          request={details}
          status={statusOf(details)}
          onMarkClaimed={() => void markClaimed(details.id)}
          onClose={() => setDetailsId(null)}
        />
      )}
    </div>
  );
}
