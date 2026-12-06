import { useEffect, useState } from 'react';
import deployedIllustration from '../../../assets/admin/dashboard/deployed.svg';
import lowStockIllustration from '../../../assets/admin/dashboard/low-stock.svg';
import readyBundlesIllustration from '../../../assets/admin/dashboard/ready-bundles.svg';
import totalItemsIllustration from '../../../assets/admin/dashboard/total-items.svg';
import type { StockActivity, StockCategoryKey } from '../../../data/admin/dashboard';
import type { OverviewStat, StockShare } from '../../../data/admin/inventory';
import {
  fetchBundles,
  fetchDashboardSummary,
  fetchInventoryItems,
  fetchRecentTransactions,
  toStockActivity,
  toUiCategory,
  type BackendInventoryItem,
} from '../../../services/inventoryApi';
import { LowStockAlert } from '../dashboard/components/LowStockAlert';
import { ActivityCard } from './components/ActivityCard';
import { OverviewHeader } from './components/OverviewHeader';
import { OverviewStatCard } from './components/OverviewStatCard';
import { StockDistributionCard } from './components/StockDistributionCard';

const CATEGORY_LABELS: Record<StockCategoryKey, string> = {
  food: 'Food & Water',
  medical: 'Medical',
  rescue: 'Rescue Gear',
  other: 'Others',
};

function computeStockDistribution(items: BackendInventoryItem[]): StockShare[] {
  const counts: Record<StockCategoryKey, number> = { food: 0, medical: 0, rescue: 0, other: 0 };
  for (const item of items) {
    counts[toUiCategory(item.category)] += Math.max(0, item.quantity);
  }
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const keys: StockCategoryKey[] = ['food', 'medical', 'rescue', 'other'];

  return keys.map((key) => {
    const qty = counts[key];
    const percent = total > 0 ? Math.round((qty / total) * 100) : 25;
    return {
      key,
      label: CATEGORY_LABELS[key],
      share: total > 0 ? Math.max(1, qty) : 1,
      percent,
    };
  });
}

/** Inventory - Dashboard tab: live overview of relief supplies from Spring Boot API. */
export function InventoryDashboardPage() {
  const [stats, setStats] = useState<OverviewStat[]>([
    {
      key: 'total',
      label: 'Total Items',
      value: 0,
      note: 'In catalog',
      noteClass: 'text-trend-up',
      illustration: totalItemsIllustration,
      illustrationClass: 'h-21.75 w-25',
    },
    {
      key: 'ready',
      label: 'Ready Bundles',
      value: 0,
      note: 'For deployment',
      noteClass: 'text-ready-ink',
      illustration: readyBundlesIllustration,
      illustrationClass: 'h-17.5 w-22',
    },
    {
      key: 'low-stock',
      label: 'Low Stock Alert',
      value: 0,
      note: 'Needs attention',
      noteClass: 'text-attention-ink',
      illustration: lowStockIllustration,
      illustrationClass: 'h-15.5 w-20',
    },
    {
      key: 'deployed',
      label: 'Total Stock Units',
      value: 0,
      note: 'Across categories',
      noteClass: 'text-deployed-ink',
      illustration: deployedIllustration,
      illustrationClass: 'h-20.5 w-24.25',
    },
  ]);
  const [stockShares, setStockShares] = useState<StockShare[]>(() => computeStockDistribution([]));
  const [alert, setAlert] = useState<{ title: string; detail: string }>({
    title: 'All stock levels healthy',
    detail: 'No items are currently below their safety threshold.',
  });
  const [activities, setActivities] = useState<StockActivity[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [summary, items, bundles, transactions] = await Promise.all([
          fetchDashboardSummary(),
          fetchInventoryItems(),
          fetchBundles(),
          fetchRecentTransactions(),
        ]);
        if (!active) return;

        const readyBundlesTotal = bundles.reduce((sum, b) => sum + (b.maxProducibleKits ?? 0), 0);
        const attentionCount = summary.lowStockCount + summary.restockNeededCount + summary.outOfStockCount;

        setStats((prev) =>
          prev.map((card) => {
            if (card.key === 'total') return { ...card, value: summary.totalItems };
            if (card.key === 'ready') return { ...card, value: readyBundlesTotal };
            if (card.key === 'low-stock') return { ...card, value: attentionCount };
            return { ...card, value: summary.totalStockQuantity };
          }),
        );

        setStockShares(computeStockDistribution(items));

        const lowItems = items.filter(
          (i) => i.status === 'LOW_STOCK' || i.status === 'RESTOCK_NEEDED' || i.status === 'OUT_OF_STOCK',
        );
        if (lowItems.length > 0) {
          const names = lowItems.slice(0, 3).map((i) => i.name).join(', ');
          setAlert({
            title: `${lowItems.length} item${lowItems.length === 1 ? '' : 's'} running low or out of stock`,
            detail: `${names}${lowItems.length > 3 ? ` and ${lowItems.length - 3} more` : ''} require immediate restocking.`,
          });
        }

        setActivities(transactions.slice(0, 4).map(toStockActivity));
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to connect to inventory backend');
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-col px-19.75 pt-11 pb-8">
      <OverviewHeader />

      {error && (
        <div className="mt-4 rounded-info border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
          Backend offline or unreachable: {error}
        </div>
      )}

      <div className="mt-6.5 grid grid-cols-4 gap-2.25">
        {stats.map((stat) => (
          <OverviewStatCard key={stat.key} stat={stat} />
        ))}
      </div>

      <div className="mt-11">
        <StockDistributionCard categories={stockShares} />
      </div>

      <section className="mt-6 flex flex-col">
        <h2 className="text-lg leading-none font-extrabold text-legend-ink/65">LIVE ACTIVITY</h2>
        <p className="mt-2 pl-5 text-label font-semibold text-legend-ink/76">Urgent Alerts &amp; Recent Stock Logs</p>
        <div className="mt-3.5">
          <LowStockAlert title={alert.title} detail={alert.detail} size="inventory" />
        </div>
        {activities.length === 0 ? (
          <p className="mt-6 text-sm font-medium text-legend-ink/60">No stock transactions recorded yet.</p>
        ) : (
          <div className="mt-8.5 grid grid-cols-[581fr_572fr] gap-4.5">
            {activities.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
