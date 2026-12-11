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
import { MobileLogCard } from './components/MobileLogCard';
import { MobileLowStockBanner } from './components/MobileLowStockBanner';
import { MobileScreenHeading } from './components/MobileScreenHeading';
import { MobileStockCard } from './components/MobileStockCard';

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
    const percent = total > 0 ? Math.round((qty / total) * 100) : 0;
    return {
      key,
      label: CATEGORY_LABELS[key],
      share: qty,
      percent,
    };
  });
}

const MOBILE_NOTE: Record<OverviewStat['key'], string> = {
  ready: 'text-mobile-tab-text',
  total: 'text-inv-in-ink',
  'low-stock': 'text-inv-low-ink',
  'stock-units': 'text-inv-link',
};

/** Inventory - Dashboard on mobile, wired to Spring Boot API. */
export function MobileInventoryDashboardPage() {
  const [stats, setStats] = useState<OverviewStat[]>([
    {
      key: 'total',
      label: 'Total Items',
      value: 0,
      note: 'In catalog',
      noteClass: 'text-inv-in-ink',
      illustration: totalItemsIllustration,
      illustrationClass: 'h-7.5 w-8.5',
    },
    {
      key: 'ready',
      label: 'Ready Bundles',
      value: 0,
      note: 'For deployment',
      noteClass: 'text-mobile-tab-text',
      illustration: readyBundlesIllustration,
      illustrationClass: 'h-7.5 w-8.5',
    },
    {
      key: 'low-stock',
      label: 'Low Stock Alert',
      value: 0,
      note: 'Needs attention',
      noteClass: 'text-inv-low-ink',
      illustration: lowStockIllustration,
      illustrationClass: 'h-7.5 w-8.5',
    },
    {
      key: 'stock-units',
      label: 'Total Stock Units',
      value: 0,
      note: 'Units on hand',
      noteClass: 'text-inv-link',
      illustration: deployedIllustration,
      illustrationClass: 'h-7.5 w-8.5',
    },
  ]);
  const [stockShares, setStockShares] = useState<StockShare[]>(() => computeStockDistribution([]));
  const [alert, setAlert] = useState({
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

        const readyBundlesTotal = bundles.reduce((sum, b) => sum + (b.assembledCount ?? 0), 0);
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

        setActivities(transactions.slice(0, 4).map((tx) => toStockActivity(tx)));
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
      <MobileScreenHeading eyebrow="OVERVIEW" title="Good day, Admin!" subtitle="Status of relief supplies" />
      {error && (
        <div className="rounded-[12px] border border-red-300 bg-red-50 px-3 py-2 text-inv-xs font-medium text-red-700">
          Backend offline or unreachable: {error}
        </div>
      )}
      <ul className="grid grid-cols-2 gap-2">
        {stats.map((stat) => (
          <li key={stat.key} className="flex flex-col gap-1.25 rounded-[14px] border border-mobile-tab-border bg-white p-2.5">
            <p className="text-inv-xs font-semibold text-mobile-tab-text">{stat.label}</p>
            <p className="flex items-center gap-0.5">
              <span className="flex-1 text-inv-stat font-bold tracking-[-0.7px] text-inv-ink tabular-nums">{stat.value}</span>
              <img src={stat.illustration} alt="" className="h-7.5 w-8.5 object-contain" />
            </p>
            <p className={`text-inv-2xs font-semibold ${MOBILE_NOTE[stat.key]}`}>
              {stat.trendUp && '↑ '}
              {stat.note}
            </p>
          </li>
        ))}
      </ul>
      <MobileStockCard categories={stockShares} />
      <section aria-labelledby="inv-live-title" className="flex flex-col gap-2">
        <div className="flex flex-col gap-0.75">
          <h2 id="inv-live-title" className="text-inv-heading font-bold text-inv-ink">
            Live activity
          </h2>
          <p className="text-inv-xs text-mobile-tab-text">Urgent Alerts &amp; Recent Stock Logs</p>
        </div>
        <MobileLowStockBanner title={alert.title} detail={alert.detail} />
        {activities.length === 0 ? (
          <p className="py-3 text-inv-xs font-medium text-mobile-tab-text">No stock transactions recorded yet.</p>
        ) : (
          activities.map((activity) => <MobileLogCard key={activity.id} activity={activity} />)
        )}
      </section>
    </>
  );
}
