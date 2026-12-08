import { INVENTORY_ALERT, INVENTORY_LOG } from '../../../data/admin/inventory';
import { MobileLogCard } from './components/MobileLogCard';
import { MobileLowStockBanner } from './components/MobileLowStockBanner';
import { MobileScreenHeading } from './components/MobileScreenHeading';

/** Inventory - Logs on mobile (Figma Mobile · Logs 1733:18331). */
export function MobileInventoryLogPage() {
  return (
    <>
      <MobileScreenHeading eyebrow="STOCK MOVEMENT" title="Inventory Logs" />
      <MobileLowStockBanner title={INVENTORY_ALERT.title} detail={INVENTORY_ALERT.detail} />
      <ul className="flex flex-col gap-2">
        {INVENTORY_LOG.map((activity) => (
          <li key={activity.id}>
            <MobileLogCard activity={activity} />
          </li>
        ))}
      </ul>
    </>
  );
}
