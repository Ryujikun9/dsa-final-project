import { INVENTORY_ACTIVITY, INVENTORY_ALERT, INVENTORY_STOCK, OVERVIEW_STATS } from '../../../data/admin/inventory';
import { LowStockAlert } from '../dashboard/components/LowStockAlert';
import { ActivityCard } from './components/ActivityCard';
import { OverviewHeader } from './components/OverviewHeader';
import { OverviewStatCard } from './components/OverviewStatCard';
import { StockDistributionCard } from './components/StockDistributionCard';

/** Inventory - Dashboard tab (Figma Desktop - Admin, 895:17680): overview of relief supplies. */
export function InventoryDashboardPage() {
  return (
    <div className="flex flex-col px-19.75 pt-11">
      <OverviewHeader />

      <div className="mt-6.5 grid grid-cols-4 gap-2.25">
        {OVERVIEW_STATS.map((stat) => (
          <OverviewStatCard key={stat.key} stat={stat} />
        ))}
      </div>

      <div className="mt-11">
        <StockDistributionCard categories={INVENTORY_STOCK} />
      </div>

      <section className="mt-6 flex flex-col">
        <h2 className="text-lg leading-none font-extrabold text-legend-ink/65">LIVE ACTIVITY</h2>
        <p className="mt-2 pl-5 text-label font-semibold text-legend-ink/76">Urgent Alerts &amp; Recent Stock Logs</p>
        <div className="mt-3.5">
          <LowStockAlert title={INVENTORY_ALERT.title} detail={INVENTORY_ALERT.detail} size="inventory" />
        </div>
        <div className="mt-8.5 grid grid-cols-[581fr_572fr] gap-4.5">
          {INVENTORY_ACTIVITY.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} />
          ))}
        </div>
      </section>
    </div>
  );
}
