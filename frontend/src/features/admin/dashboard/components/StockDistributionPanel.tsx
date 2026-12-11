import { Card } from '../../../../components/Card';
import { LIVE_ACTIVITY, LOW_STOCK_ALERT, STOCK_CATEGORIES } from '../../../../data/admin/dashboard';
import { ActivityRow } from './ActivityRow';
import { LowStockAlert } from './LowStockAlert';
import { StockLevelBar } from './StockLevelBar';

/** Stock Distribution panel: stock by category plus the live activity feed. */
export function StockDistributionPanel() {
  return (
    <Card title="Stock distribution" variant="admin" className="h-full bg-white" bodyClassName="flex flex-col px-7.75 pt-6">
      <h3 className="text-card-title leading-4.5 font-semibold text-ink">Stock Levels by Category</h3>
      <div className="mt-5 px-3.25">
        <StockLevelBar categories={STOCK_CATEGORIES} />
      </div>

      <h3 className="mt-6 text-card-title leading-4.5 font-semibold text-ink">Live Activity</h3>
      <div className="mt-4 flex flex-col gap-3 px-3.25">
        <LowStockAlert title={LOW_STOCK_ALERT.title} detail={LOW_STOCK_ALERT.detail} />
        {LIVE_ACTIVITY.map((activity) => (
          <ActivityRow key={activity.id} activity={activity} />
        ))}
      </div>
    </Card>
  );
}
