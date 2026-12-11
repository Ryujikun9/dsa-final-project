import { useState } from 'react';
import { Button } from '../../../../components/Button';
import { ExitTab } from '../../../../components/ExitTab';
import { Modal } from '../../../../components/Modal';
import {
  adjustInventoryStock,
  createInventoryItem,
  deleteInventoryItem,
  updateInventoryItem,
  type BackendItemCategory,
} from '../../../../services/inventoryApi';
import { formatUniformName } from '../../../../utils/formatName';
import { FormField } from './FormField';

export interface EditableItem {
  backendId: number;
  name: string;
  sku: string;
  backendCategory: BackendItemCategory;
  quantity: number;
  unit: string;
  lowStockThreshold: number;
  rawExpiration: string;
  supplier: string;
}

interface ItemFormModalProps {
  /** The row being edited; omit for "Add new item". */
  item?: EditableItem;
  onClose: () => void;
  onSaved: () => void;
}

const TITLE_ID = 'item-form-title';
const INPUT_BOX =
  'h-13 w-full rounded-field border-[0.5px] border-black/17 bg-field-fill px-5.25 text-base font-bold text-legend-ink/80 shadow-raised outline-none placeholder:text-legend-ink/36 focus:border-navy';

const CATEGORY_OPTIONS: { value: BackendItemCategory; label: string }[] = [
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

/** Add new item / Edit item popup over the Items tab, wired to Spring Boot API. */
export function ItemFormModal({ item, onClose, onSaved }: ItemFormModalProps) {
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
            remarks: 'Updated via Admin Inventory UI',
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
    <Modal onClose={onClose} labelledBy={TITLE_ID} tinted contained>
      <div className="relative flex w-177.5 flex-col rounded-form bg-white px-8.75 pt-11.5 pb-12">
        <ExitTab onExit={onClose} className="absolute top-16 left-full" />
        <p className="text-base leading-tight font-bold text-legend-ink/57">INVENTORY RECORDS</p>
        <h2 id={TITLE_ID} className="text-form-title leading-tight font-bold text-legend-ink">
          {item ? 'Edit item' : 'Add new item'}
        </h2>

        {error && (
          <div className="mt-3 rounded-info border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        <div className="mt-3">
          <FormField label="Item name">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setName((prev) => formatUniformName(prev))}
              placeholder="Enter item name (e.g., Canned Goods)"
              className={INPUT_BOX}
            />
          </FormField>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-x-7.5 gap-y-5">
          <FormField label="SKU code">
            <input
              type="text"
              value={sku}
              disabled={Boolean(item)}
              onChange={(e) => setSku(e.target.value)}
              placeholder="e.g. CDG-2026-001"
              className={`${INPUT_BOX} disabled:opacity-60`}
            />
          </FormField>
          <FormField label="Category">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as BackendItemCategory)}
              className={INPUT_BOX}
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Stock quantity">
            <input
              type="number"
              min={0}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className={INPUT_BOX}
            />
          </FormField>
          <FormField label="Unit">
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className={INPUT_BOX}
            >
              {!UNIT_OPTIONS.includes(unit as (typeof UNIT_OPTIONS)[number]) && unit && (
                <option value={unit}>{unit}</option>
              )}
              {UNIT_OPTIONS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label={isFoodAndWater ? 'Expiration date' : 'Expiration date (optional)'}>
            <input
              type="date"
              required={isFoodAndWater}
              value={expirationDate}
              onChange={(e) => setExpirationDate(e.target.value)}
              className={INPUT_BOX}
            />
          </FormField>
          <FormField label="Low stock threshold">
            <input
              type="number"
              min={0}
              value={lowStockThreshold}
              onChange={(e) => setLowStockThreshold(e.target.value)}
              className={INPUT_BOX}
            />
          </FormField>
          <div className="col-span-2">
            <FormField label="Supplier">
              <input
                type="text"
                required
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                placeholder="e.g. Dole PH / DSWD"
                className={INPUT_BOX}
              />
            </FormField>
          </div>
        </div>

        <div className="mt-10 flex gap-3.5">
          {!item && (
            <Button variant="plain" size="form" className="min-w-0 flex-1 basis-0" onClick={onClose}>
              Cancel
            </Button>
          )}
          {item && (
            <Button
              variant="plain"
              size="form"
              className="min-w-0 flex-1 basis-0 border border-red-300 text-red-700 hover:bg-red-50"
              onClick={handleDelete}
            >
              {saving ? '...' : 'Delete'}
            </Button>
          )}
          <Button variant="navy" size="form" className="min-w-0 flex-1 basis-0" onClick={handleSubmit}>
            {saving ? 'Saving...' : item ? 'Save Changes' : 'Add item'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
