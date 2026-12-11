import { useState } from 'react';
import {
  adjustInventoryStock,
  createInventoryItem,
  deleteInventoryItem,
  updateInventoryItem,
  type BackendItemCategory,
  type toUiInventoryItem,
} from '../../../../services/inventoryApi';
import { formatUniformName } from '../../../../utils/formatName';
import { MobileSelectField, MobileTextField } from './MobileField';
import { MobileFormScreen } from './MobileFormScreen';

export type MobileEditableItem = ReturnType<typeof toUiInventoryItem>;

interface MobileItemFormProps {
  /** The item being edited; omit for "Add new item". */
  item?: MobileEditableItem;
  onClose: () => void;
  onSaved: () => void;
}

const CATEGORY_OPTIONS: readonly { value: BackendItemCategory; label: string }[] = [
  { value: 'FOOD_AND_WATER', label: 'Food & Water' },
  { value: 'MEDICAL', label: 'Medical Supplies' },
  { value: 'RESCUE_GEAR', label: 'Rescue Gear' },
  { value: 'CLOTHING', label: 'Clothing' },
  { value: 'SHELTER_MATERIALS', label: 'Shelter Materials' },
  { value: 'EQUIPMENT', label: 'Emergency Equipment' },
];

const UNIT_OPTIONS = [
  'pcs',
  'cans',
  'bottles',
  'boxes',
  'packs',
  'bags',
  'kits',
  'kg',
  'liters',
  'rolls',
  'sets',
] as const;

const TITLE_ID = 'mobile-item-form-title';
const INPUT_CLASS =
  'h-11.5 w-full rounded-card border border-mobile-tab-border bg-inv-page px-2.75 text-inv-base text-inv-ink outline-none focus:border-inv-link placeholder:text-mobile-tab-text';

/** Add new item / Edit item on mobile, wired to Spring Boot API. */
export function MobileItemForm({ item, onClose, onSaved }: MobileItemFormProps) {
  const [name, setName] = useState(item?.name ?? '');
  const [sku, setSku] = useState(item?.sku ?? '');
  const [category, setCategory] = useState<BackendItemCategory>(item?.backendCategory ?? 'FOOD_AND_WATER');
  const [quantity, setQuantity] = useState(String(item?.quantity ?? 0));
  const [unit, setUnit] = useState(item?.unit ?? 'pcs');
  const [lowStockThreshold, setLowStockThreshold] = useState(String(item?.lowStockThreshold ?? 10));
  const [expirationDate, setExpirationDate] = useState(item?.rawExpiration ?? '');
  const [supplier, setSupplier] = useState(item?.supplier ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFoodAndWater = category === 'FOOD_AND_WATER';

  const unitSelectOptions = [
    ...(!UNIT_OPTIONS.includes(unit as (typeof UNIT_OPTIONS)[number]) && unit ? [{ value: unit, label: unit }] : []),
    ...UNIT_OPTIONS.map((u) => ({ value: u, label: u })),
  ];

  const handleSubmit = async () => {
    const trimmedName = formatUniformName(name);
    const trimmedSku = sku.trim();
    const trimmedSupplier = supplier.trim();
    const trimmedExpiration = expirationDate.trim();
    const parsedQty = Number.parseInt(quantity, 10);
    const parsedThreshold = Number.parseInt(lowStockThreshold, 10);

    if (!trimmedName) {
      setError('Item name is required.');
      return;
    }
    setName(trimmedName);
    if (!item && !trimmedSku) {
      setError('SKU code is required.');
      return;
    }
    if (Number.isNaN(parsedQty) || parsedQty < 0) {
      setError('Stock quantity must be 0 or greater.');
      return;
    }
    if (Number.isNaN(parsedThreshold) || parsedThreshold < 0) {
      setError('Low stock threshold must be 0 or greater.');
      return;
    }
    if (isFoodAndWater && !trimmedExpiration) {
      setError('Expiration date is required for Food & Water items.');
      return;
    }
    if (!trimmedSupplier) {
      setError('Supplier is required.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      if (item) {
        await updateInventoryItem(item.backendId, {
          name: trimmedName,
          category,
          unit: unit.trim() || 'pcs',
          lowStockThreshold: parsedThreshold,
          expirationDate: trimmedExpiration || null,
          supplier: trimmedSupplier,
        });
        const delta = parsedQty - item.quantity;
        if (delta !== 0) {
          await adjustInventoryStock(item.backendId, {
            adjustmentQuantity: delta,
            remarks: 'Updated via Mobile Admin Inventory UI',
          });
        }
      } else {
        await createInventoryItem({
          sku: trimmedSku,
          name: trimmedName,
          category,
          quantity: parsedQty,
          unit: unit.trim() || 'pcs',
          lowStockThreshold: parsedThreshold,
          expirationDate: trimmedExpiration || null,
          supplier: trimmedSupplier,
        });
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!item) return;
    setSaving(true);
    setError(null);
    try {
      await deleteInventoryItem(item.backendId);
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete item');
    } finally {
      setSaving(false);
    }
  };

  return (
    <MobileFormScreen
      titleId={TITLE_ID}
      onClose={onClose}
      footer={
        <>
          {!item ? (
            <button
              type="button"
              onClick={onClose}
              className="h-11 min-w-0 flex-1 basis-0 cursor-pointer rounded-card border border-mobile-tab-border bg-white text-inv-base font-semibold text-inv-ink hover:bg-inv-page"
            >
              Cancel
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={handleDelete}
              className="h-11 min-w-0 flex-1 basis-0 cursor-pointer rounded-card border border-red-300 bg-white text-inv-base font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              {saving ? '...' : 'Delete'}
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handleSubmit}
            className="h-11 min-w-0 flex-1 basis-0 cursor-pointer rounded-card bg-navy text-inv-base font-semibold text-white hover:brightness-125 disabled:opacity-50"
          >
            {saving ? 'Saving...' : item ? 'Save Changes' : 'Add item'}
          </button>
        </>
      }
    >
      <header className="flex flex-col gap-1">
        <p className="text-inv-2xs font-bold tracking-[1.05px] text-mobile-tab-text">INVENTORY RECORDS</p>
        <h2 id={TITLE_ID} className="text-inv-title font-bold tracking-[-0.7px] text-inv-ink">
          {item ? 'Edit item' : 'Add new item'}
        </h2>
      </header>
      {error && (
        <div className="rounded-[12px] border border-red-300 bg-red-50 px-3 py-2 text-inv-xs font-medium text-red-700">
          {error}
        </div>
      )}
      <div className="flex flex-col gap-4 rounded-[14px] border border-mobile-tab-border bg-white p-3.5">
        <label className="flex flex-col gap-2">
          <span className="text-inv-sm font-semibold text-inv-ink">Item name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setName((prev) => formatUniformName(prev))}
            placeholder="Enter item name (e.g., Canned Goods)"
            className={INPUT_CLASS}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-inv-sm font-semibold text-inv-ink">SKU code</span>
          <input
            value={sku}
            disabled={Boolean(item)}
            onChange={(e) => setSku(e.target.value)}
            placeholder="e.g. CDG-2026-001"
            className={`${INPUT_CLASS} disabled:opacity-60`}
          />
        </label>
        <MobileSelectField label="Category" value={category} options={CATEGORY_OPTIONS} onChange={setCategory} />
        <div className="grid grid-cols-2 gap-2.5">
          <MobileTextField label="Stock quantity" value={quantity} onChange={setQuantity} inputMode="numeric" />
          <MobileSelectField label="Unit" value={unit} options={unitSelectOptions} onChange={setUnit} />
        </div>
        <label className="flex flex-col gap-2">
          <span className="text-inv-sm font-semibold text-inv-ink">
            {isFoodAndWater ? 'Expiration date' : 'Expiration date (optional)'}
          </span>
          <input
            type="date"
            required={isFoodAndWater}
            value={expirationDate}
            onChange={(e) => setExpirationDate(e.target.value)}
            className={INPUT_CLASS}
          />
        </label>
        <MobileTextField label="Low stock threshold" value={lowStockThreshold} onChange={setLowStockThreshold} inputMode="numeric" />
        <MobileTextField label="Supplier" value={supplier} onChange={setSupplier} placeholder="e.g. Dole PH / DSWD" />
      </div>
    </MobileFormScreen>
  );
}
