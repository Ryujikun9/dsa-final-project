import { INVENTORY_ALERT, INVENTORY_LOG } from '../../../data/admin/inventory';
import { LowStockAlert } from '../dashboard/components/LowStockAlert';
import { ActivityCard } from './components/ActivityCard';
import { LogHeader } from './components/LogHeader';

/** Inventory - Log tab (Figma Desktop - Admin, 895:18364): recent stock movement. */
export function InventoryLogPage() {
  return (
    <div className="flex flex-col px-19.75 pt-10.5">
      <LogHeader />
      <div className="mt-2.75">
        <LowStockAlert title={INVENTORY_ALERT.title} detail={INVENTORY_ALERT.detail} size="log" />
      </div>
      <div className="mt-14 grid grid-cols-2 gap-x-3.75 gap-y-8 pl-0.5">
        {INVENTORY_LOG.map((activity) => (
          <ActivityCard key={activity.id} activity={activity} size="log" />
        ))}
      </div>
    </div>
  );
}
