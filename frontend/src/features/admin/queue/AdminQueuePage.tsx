import { DistributionConfigCard } from './components/DistributionConfigCard';
import { HouseholdRequestTable } from './components/HouseholdRequestTable';
import { PriorityStatCard } from './components/PriorityStatCard';
import { QueueOverviewCard } from './components/QueueOverviewCard';

/**
 * Admin Queue, Relief Goods Distribution (Figma 895:5101): distribution settings, the queue overview,
 * approved totals per priority, and the household request table with its date range calendar.
 */
export function AdminQueuePage() {
  return (
    <div className="min-h-full bg-white pt-6.25 pb-10.75 pl-8.25">
      <h1 className="text-aq-title leading-12 font-bold text-black">Relief Goods Distribution</h1>
      <p className="mt-0.5 pl-0.5 text-xl text-black">Monitor and manage relief distribution activities.</p>

      <div className="mt-3.75 ml-1.25 flex w-316.5 gap-4.5">
        <DistributionConfigCard />
        <QueueOverviewCard />
      </div>

      <div className="mt-6 ml-1.25 grid w-316.5 grid-cols-[411px_410px_1fr] gap-3">
        <PriorityStatCard priority="high" />
        <PriorityStatCard priority="mid" />
        <PriorityStatCard priority="low" />
      </div>

      <div className="mt-3.75">
        <HouseholdRequestTable />
      </div>
    </div>
  );
}
