import { useEffect, useState } from 'react';
import { INVENTORY_STATS } from '../../../data/admin/dashboard';
import { fetchBundles, fetchDashboardSummary } from '../../../services/inventoryApi';

/** Total Items / Ready Bundles / Low Stock Alert / Total Stock Units tiles on mobile Admin Dashboard. */
export function MobileInventoryTiles() {
  const [values, setValues] = useState<Record<string, number>>({});

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [summary, bundles] = await Promise.all([fetchDashboardSummary(), fetchBundles()]);
        if (!active) return;
        const readyTotal = bundles.reduce((sum, b) => sum + (b.assembledCount ?? 0), 0);
        const attentionCount = summary.lowStockCount + summary.restockNeededCount + summary.outOfStockCount;
        setValues({
          total: summary.totalItems,
          ready: readyTotal,
          'low-stock': attentionCount,
          deployed: summary.totalStockQuantity,
        });
      } catch {
        // Keep fallback 0/initial values if backend is unreachable
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <ul className="grid grid-cols-2 gap-4">
      {INVENTORY_STATS.map((stat) => (
        <li
          key={stat.key}
          className="flex min-h-19.5 items-center gap-2.5 overflow-hidden rounded-card border border-black/4 bg-white py-3.5 pr-2.5 pl-3 text-ink shadow-card"
        >
          <img src={stat.illustration} alt="" className="size-12 shrink-0" />
          <div className="flex min-w-0 flex-col gap-0.5 font-bold">
            <span className="text-inv-sm leading-4.5">
              {stat.key === 'deployed' ? 'Total Stock Units' : stat.label}
            </span>
            <span className="text-[26px] leading-[1.1] tabular-nums">
              {values[stat.key] ?? 0}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
