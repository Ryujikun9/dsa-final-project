import { useEffect, useState } from 'react';
import deployedIllustration from '../../../assets/admin/dashboard/deployed.svg';
import lowStockIllustration from '../../../assets/admin/dashboard/low-stock.svg';
import readyBundlesIllustration from '../../../assets/admin/dashboard/ready-bundles.svg';
import totalItemsIllustration from '../../../assets/admin/dashboard/total-items.svg';
import type { StockActivity } from '../../../data/admin/dashboard';
import { itemGroupOf, type DistributionShare, type OverviewStat } from '../../../data/admin/inventory';
import {
  fetchInventoryItems,
  fetchInventoryStatValues,
  fetchRecentTransactions,
  toStockActivity,
  unitsById,
  type BackendInventoryItem,
} from '../../../services/inventoryApi';
import { MAYOR_ROUTES } from '../../../routes';
import { LowStockAlert } from '../../admin/dashboard/components/LowStockAlert';
import { ActivityCard } from '../../admin/inventory/components/ActivityCard';
import { OverviewHeader } from '../../admin/inventory/components/OverviewHeader';
import { OverviewStatCard } from '../../admin/inventory/components/OverviewStatCard';
import { StockDistributionCard } from '../../admin/inventory/components/StockDistributionCard';

type ShareKey = DistributionShare['key'];

/** Stock Distribution segments in design order (Figma 2370:6126). */
const SEGMENTS: readonly { key: ShareKey; label: string }[] = [
  { key: 'food', label: 'Food & Water' },
  { key: 'medicine', label: 'Medicines' },
  { key: 'medical', label: 'Medical' },
  { key: 'rescue', label: 'Rescue Gear' },
  { key: 'other', label: 'Others' },
];

/** Units on hand per segment: Food and Beverages are Food & Water; Medicine is split out of Medical. */
function computeStockDistribution(items: BackendInventoryItem[]): DistributionShare[] {
  const counts: Record<ShareKey, number> = { food: 0, medicine: 0, medical: 0, rescue: 0, other: 0 };
  for (const item of items) {
    const group = itemGroupOf(item.displayCategory, item.category).key;
    const key: ShareKey =
      group === 'food' || group === 'beverages'
        ? 'food'
        : group === 'medicine' || group === 'medical' || group === 'rescue'
          ? group
          : 'other';
    counts[key] += Math.max(0, item.quantity);
  }
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  return SEGMENTS.map(({ key, label }) => ({
    key,
    label,
    share: counts[key],
    percent: total > 0 ? Math.round((counts[key] / total) * 100) : 0,
  }));
}

/** Inventory - Dashboard tab, OVERVIEW (Figma 2370:6126): live summary of relief supplies from the Spring Boot API. */
export function MayorInventoryDashboardPage() {
  const [stats, setStats] = useState<OverviewStat[]>([
    {
      key: 'total',
      label: 'Total Items',
      value: 0,
      note: 'In catalog',
      noteClass: 'text-trend-up',
      trendUp: true,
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
      label: 'Deployed',
      value: 0,
      note: 'Active locations',
      noteClass: 'text-deployed-ink',
      illustration: deployedIllustration,
      illustrationClass: 'h-20.5 w-24.25',
    },
  ]);
  const [stockShares, setStockShares] = useState<DistributionShare[]>(() => computeStockDistribution([]));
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
        const [values, items, transactions] = await Promise.all([
          fetchInventoryStatValues(),
          fetchInventoryItems(),
          fetchRecentTransactions(),
        ]);
        if (!active) return;

        // Total Items note (design: "↑ 5% this month"): share of today's catalog added this calendar month.
        const now = new Date();
        const addedThisMonth = items.filter((i) => {
          const created = i.createdAt ? new Date(i.createdAt) : null;
          return created && created.getFullYear() === now.getFullYear() && created.getMonth() === now.getMonth();
        }).length;
        const growth = items.length > 0 ? Math.round((addedThisMonth / items.length) * 100) : 0;
        setStats((prev) =>
          prev.map((card) => ({
            ...card,
            value: values[card.key],
            ...(card.key === 'total' ? { note: `${growth}% this month` } : {}),
          })),
        );

        setStockShares(computeStockDistribution(items));

        const lowItems = items.filter(
          (i) => i.status === 'LOW_STOCK' || i.status === 'RESTOCK_NEEDED' || i.status === 'OUT_OF_STOCK',
        );
        if (lowItems.length > 0) {
          const names = lowItems.slice(0, 3).map((i) => i.name).join(', ');
          setAlert({
            title: `${lowItems.length} item${lowItems.length === 1 ? ' is' : 's are'} running low`,
            detail: `${names}${lowItems.length > 3 ? ` and ${lowItems.length - 3} more` : ''} require immediate restocking.`,
          });
        }

        const units = unitsById(items);
        // The design shows the two latest movements side by side.
        setActivities(transactions.slice(0, 2).map((tx) => toStockActivity(tx, units)));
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
    <>
      <OverviewHeader greetName="Mayor" />
      <div className="flex flex-col page-canvas">

        {error && (
          <div className="mb-4 rounded-info border border-red-300 bg-red-50 px-4 py-2.5 text-subtitle font-medium text-red-700">
            Backend offline or unreachable: {error}
          </div>
        )}

        <div className="grid grid-cols-4 gap-2.25">
          {stats.map((stat) => (
            <OverviewStatCard key={stat.key} stat={stat} />
          ))}
        </div>

        <div className="mt-11">
          <StockDistributionCard categories={stockShares} itemsTo={MAYOR_ROUTES.inventoryItems} />
        </div>

        <section className="mt-6 flex flex-col">
          <h2 className="text-card-title leading-none font-bold text-legend-ink/65">LIVE ACTIVITY</h2>
          <p className="mt-2 pl-5 text-label font-semibold text-legend-ink/76">Urgent Alerts &amp; Recent Stock Logs</p>
          <div className="mt-3.5">
            <LowStockAlert title={alert.title} detail={alert.detail} size="inventory" />
          </div>
          {activities.length === 0 ? (
            <p className="mt-6 text-subtitle font-medium text-legend-ink/60">No stock transactions recorded yet.</p>
          ) : (
            <div className="mt-8.5 grid grid-cols-[581fr_572fr] gap-4.5">
              {activities.map((activity) => (
                <ActivityCard key={activity.id} activity={activity} />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
