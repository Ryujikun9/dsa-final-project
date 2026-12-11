import { useEffect, useState } from 'react';
import type { StockActivity } from '../../../data/admin/dashboard';
import {
  fetchAllTransactions,
  fetchInventoryItems,
  toStockActivity,
} from '../../../services/inventoryApi';
import { MobileLogCard } from './components/MobileLogCard';
import { MobileLowStockBanner } from './components/MobileLowStockBanner';
import { MobileScreenHeading } from './components/MobileScreenHeading';

/** Inventory - Logs on mobile, wired to Spring Boot API. */
export function MobileInventoryLogPage() {
  const [logs, setLogs] = useState<StockActivity[]>([]);
  const [alert, setAlert] = useState({
    title: 'All stock levels healthy',
    detail: 'No items are currently below their safety threshold.',
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [transactions, items] = await Promise.all([
          fetchAllTransactions(),
          fetchInventoryItems(),
        ]);
        if (!active) return;

        setLogs(transactions.map((tx) => toStockActivity(tx)));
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
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load transaction logs');
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <MobileScreenHeading eyebrow="STOCK MOVEMENT" title="Inventory Logs" />
      {error && (
        <div className="rounded-[12px] border border-red-300 bg-red-50 px-3 py-2 text-inv-xs font-medium text-red-700">
          {error}
        </div>
      )}
      <MobileLowStockBanner title={alert.title} detail={alert.detail} />
      {logs.length === 0 ? (
        <p className="py-3 text-inv-xs font-medium text-mobile-tab-text">No stock transactions recorded yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {logs.map((activity) => (
            <li key={activity.id}>
              <MobileLogCard activity={activity} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
