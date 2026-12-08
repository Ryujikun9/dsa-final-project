import { useState } from 'react';
import {
  ITEM_CATEGORY_CHIPS,
  ITEM_STATUS_LABEL,
  NEW_ITEM_DRAFT,
  type InventoryItem,
  type ItemStatus,
} from '../../../../data/admin/inventory';
import type { StockCategoryKey } from '../../../../data/admin/dashboard';
import { MobileSelectField, MobileTextField } from './MobileField';
import { MobileFormButtons, MobileFormScreen } from './MobileFormScreen';

interface MobileItemFormProps {
  /** The item being edited; omit for "Add new item". */
  item?: InventoryItem;
  onClose: () => void;
}

const CATEGORY_OPTIONS = ITEM_CATEGORY_CHIPS.filter((chip) => chip.key !== 'all').map((chip) => ({
  value: chip.key as StockCategoryKey,
  label: chip.label,
}));
const STATUS_OPTIONS = (Object.keys(ITEM_STATUS_LABEL) as ItemStatus[]).map((status) => ({ value: status, label: ITEM_STATUS_LABEL[status] }));
const TITLE_ID = 'mobile-item-form-title';

/**
 * Add new item / Edit item on mobile (Figma Mobile · Add item 1733:18770, Edit item 1733:18815).
 * The fields can be typed in, but like desktop nothing is saved: both buttons close the screen.
 */
export function MobileItemForm({ item, onClose }: MobileItemFormProps) {
  const [values, setValues] = useState(() =>
    item
      ? { name: item.name, sku: item.sku, category: item.category, quantity: String(item.quantity), unit: item.unit, expiration: item.expiration, status: item.status }
      : { ...NEW_ITEM_DRAFT, category: NEW_ITEM_DRAFT.category as StockCategoryKey, status: NEW_ITEM_DRAFT.status as ItemStatus },
  );
  const set = <K extends keyof typeof values>(key: K) => (value: (typeof values)[K]) => setValues((current) => ({ ...current, [key]: value }));
  const handleSubmit = () => {
    // TODO(unconnected): no backend; Add item / Save Changes only close the screen, like desktop.
    onClose();
  };

  return (
    <MobileFormScreen
      titleId={TITLE_ID}
      onClose={onClose}
      footer={<MobileFormButtons submitLabel={item ? 'Save Changes' : 'Add item'} onCancel={onClose} onSubmit={handleSubmit} />}
    >
      <header className="flex flex-col gap-1">
        <p className="text-inv-2xs font-bold tracking-[1.05px] text-mobile-tab-text">INVENTORY RECORDS</p>
        <h2 id={TITLE_ID} className="text-inv-title font-bold tracking-[-0.7px] text-inv-ink">
          {item ? 'Edit item' : 'Add new item'}
        </h2>
      </header>
      <div className="flex flex-col gap-4 rounded-[14px] border border-mobile-tab-border bg-white p-3.5">
        <MobileTextField label="Item name" value={values.name} onChange={set('name')} placeholder="Enter item name" />
        <MobileTextField label="SKU code" value={values.sku} onChange={set('sku')} />
        <MobileSelectField label="Category" value={values.category} options={CATEGORY_OPTIONS} onChange={set('category')} />
        <div className="grid grid-cols-2 gap-2.5">
          <MobileTextField label="Stock quantity" value={values.quantity} onChange={set('quantity')} inputMode="numeric" />
          <MobileTextField label="Unit" value={values.unit} onChange={set('unit')} />
        </div>
        <MobileTextField label="Expiration date" value={values.expiration} onChange={set('expiration')} placeholder="e.g. 28 Feb 2026" />
        <MobileSelectField label="Status" value={values.status} options={STATUS_OPTIONS} onChange={set('status')} />
      </div>
    </MobileFormScreen>
  );
}
