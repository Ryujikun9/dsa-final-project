import { useState } from 'react';
import calendarIcon from '../../../../assets/admin/inventory/calendar.svg';
import { Button } from '../../../../components/Button';
import { ExitTab } from '../../../../components/ExitTab';
import { Modal } from '../../../../components/Modal';
import {
  BRAND_SUGGESTIONS,
  ITEM_GROUPS,
  SUPPLIER_SUGGESTIONS,
  UNIT_OPTIONS,
  type ItemGroupKey,
} from '../../../../data/admin/inventory';
import {
  adjustInventoryStock,
  createInventoryItem,
  updateInventoryItem,
} from '../../../../services/inventoryApi';
import { archiveItem } from '../../../../services/inventoryArchive';
import { formatUniformName } from '../../../../utils/formatName';
import { FormField } from './FormField';
import { ComboPicker, SelectPicker } from './PickerField';

export interface EditableItem {
  backendId: number;
  name: string;
  sku: string;
  group: ItemGroupKey;
  subcategory: string;
  subtype: string;
  brand: string;
  quantity: number;
  unit: string;
  lowStockThreshold: number;
  rawExpiration: string;
  supplier: string;
}

interface ItemFormModalProps {
  /** The row being edited (Figma 2370:6011 Edit Item); omit for Add new item (Figma 2370:5952). */
  item?: EditableItem;
  onClose: () => void;
  onSaved: () => void;
}

const TITLE_ID = 'item-form-title';
const INPUT_BOX =
  'h-control w-full rounded-field border-[0.5px] border-black/17 bg-field-fill px-control-x py-control-y type-input font-bold text-legend-ink/80 shadow-raised outline-none placeholder:text-legend-ink/36 focus:border-navy disabled:opacity-60';

/**
 * Add new item / Edit Item popup over the Items tab.
 * Category, Subcategory, Subtype and Brand classify the item; the Category also picks the stock group
 * the backend counts it under (Food and Beverages are Food & Water, Medical and Medicine are Medical).
 */
export function ItemFormModal({ item, onClose, onSaved }: ItemFormModalProps) {
  const [group, setGroup] = useState<ItemGroupKey>(item?.group ?? 'food');
  const [subcategory, setSubcategory] = useState(item?.subcategory ?? '');
  const [subtype, setSubtype] = useState(item?.subtype ?? '');
  const [brand, setBrand] = useState(item?.brand ?? '');
  const [name, setName] = useState(item?.name ?? '');
  const [sku, setSku] = useState(item?.sku ?? '');
  const [expirationDate, setExpirationDate] = useState(item?.rawExpiration ?? '');
  const [unit, setUnit] = useState(item?.unit ?? 'boxes');
  const [quantity, setQuantity] = useState(String(item?.quantity ?? 0));
  const [lowStockThreshold, setLowStockThreshold] = useState(String(item?.lowStockThreshold ?? 10));
  const [supplier, setSupplier] = useState(item?.supplier ?? '');
  const [saving, setSaving] = useState<'save' | 'archive' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const groupInfo = ITEM_GROUPS.find((g) => g.key === group) ?? ITEM_GROUPS[0];
  const needsExpiration = groupInfo.backend === 'FOOD_AND_WATER';
  const subcategoryOptions = Object.keys(groupInfo.subcategories);
  const subtypeOptions = groupInfo.subcategories[subcategory] ?? Object.values(groupInfo.subcategories).flat();
  const units = UNIT_OPTIONS.includes(unit) || !unit ? UNIT_OPTIONS : [unit, ...UNIT_OPTIONS];

  const changeGroup = (next: ItemGroupKey) => {
    setGroup(next);
    // A subcategory of the old category no longer fits.
    setSubcategory('');
    setSubtype('');
  };

  const handleSubmit = async () => {
    const trimmedName = formatUniformName(name);
    const trimmedSku = sku.trim();
    const trimmedSupplier = supplier.trim();
    const parsedQty = Number.parseInt(quantity, 10);
    const parsedThreshold = Number.parseInt(lowStockThreshold, 10);

    if (!trimmedName) return setError('Item name is required.');
    setName(trimmedName);
    if (!item && !trimmedSku) return setError('SKU code is required.');
    if (Number.isNaN(parsedQty) || parsedQty < 0) return setError('Stock quantity must be 0 or greater.');
    if (Number.isNaN(parsedThreshold) || parsedThreshold < 0) {
      return setError('Low stock threshold must be 0 or greater.');
    }
    if (needsExpiration && !expirationDate) {
      return setError(`Expiration date is required for ${groupInfo.label} items.`);
    }
    if (!trimmedSupplier) return setError('Supplier is required.');

    const classification = {
      category: groupInfo.backend,
      displayCategory: groupInfo.label,
      subcategory: subcategory.trim() || null,
      subtype: subtype.trim() || null,
      brand: brand.trim() || null,
    };

    setSaving('save');
    setError(null);
    try {
      if (item) {
        await updateInventoryItem(item.backendId, {
          ...classification,
          name: trimmedName,
          unit: unit || 'pcs',
          lowStockThreshold: parsedThreshold,
          expirationDate: expirationDate || null,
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
          ...classification,
          sku: trimmedSku,
          name: trimmedName,
          quantity: parsedQty,
          unit: unit || 'pcs',
          lowStockThreshold: parsedThreshold,
          expirationDate: expirationDate || null,
          supplier: trimmedSupplier,
        });
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save item');
    } finally {
      setSaving(null);
    }
  };

  const handleArchive = async () => {
    if (!item) return;
    setSaving('archive');
    setError(null);
    try {
      await archiveItem(item.backendId);
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to archive item');
    } finally {
      setSaving(null);
    }
  };

  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} tinted contained>
      <div className="relative flex w-177.5 flex-col rounded-form bg-white px-8.75 pt-11.5 pb-7.5">
        <ExitTab onExit={onClose} className="absolute top-21.5 left-full" />
        <p className="text-body leading-tight font-bold text-legend-ink/57">INVENTORY RECORDS</p>
        <h2 id={TITLE_ID} className="font-heading text-display text-legend-ink">
          {item ? 'Edit Item' : 'Add new item'}
        </h2>

        {error && (
          <div role="alert" className="mt-3 rounded-info border border-red-300 bg-red-50 px-3 py-2 text-subtitle font-medium text-red-700">
            {error}
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-x-7.5 gap-y-5">
          <FormField label="Category">
            <SelectPicker value={group} onChange={(v) => changeGroup(v as ItemGroupKey)}>
              {ITEM_GROUPS.map((g) => (
                <option key={g.key} value={g.key}>
                  {g.label}
                </option>
              ))}
            </SelectPicker>
          </FormField>
          <FormField label="Subcategory">
            <ComboPicker
              value={subcategory}
              onChange={(v) => {
                setSubcategory(v);
                setSubtype('');
              }}
              options={subcategoryOptions}
              placeholder="Select a subcategory"
            />
          </FormField>
          <FormField label="Subtype">
            <ComboPicker value={subtype} onChange={setSubtype} options={subtypeOptions} placeholder="Select a subtype" />
          </FormField>
          <FormField label="Brand">
            <ComboPicker value={brand} onChange={setBrand} options={BRAND_SUGGESTIONS} placeholder="Select a brand" />
          </FormField>

          <div className="col-span-2">
            <FormField label="Item name">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => setName((prev) => formatUniformName(prev))}
                placeholder="Enter item name"
                className={INPUT_BOX}
              />
            </FormField>
          </div>

          <FormField label="SKU Code">
            <input
              type="text"
              value={sku}
              disabled={Boolean(item)}
              onChange={(e) => setSku(e.target.value)}
              placeholder="e.g CDG-2026-001"
              className={INPUT_BOX}
            />
          </FormField>
          <FormField label={needsExpiration ? 'Expiration Date' : 'Expiration Date (optional)'}>
            <span className="relative block">
              <input
                type="date"
                required={needsExpiration}
                value={expirationDate}
                onChange={(e) => setExpirationDate(e.target.value)}
                className={`${INPUT_BOX} pr-10 [&::-webkit-calendar-picker-indicator]:opacity-0`}
              />
              <img src={calendarIcon} alt="" className="pointer-events-none absolute top-1/2 right-4 size-4.5 -translate-y-1/2" />
            </span>
          </FormField>

          <FormField label="Unit">
            <SelectPicker value={unit} onChange={setUnit}>
              {units.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </SelectPicker>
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

          <div className="col-span-2">
            <FormField label={`Low stock threshold (${unit || 'pcs'})`}>
              <input
                type="number"
                min={0}
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                className={INPUT_BOX}
              />
            </FormField>
          </div>

          <div className="col-span-2">
            <FormField label="Supplier">
              <ComboPicker value={supplier} onChange={setSupplier} options={SUPPLIER_SUGGESTIONS} placeholder="Government" />
            </FormField>
          </div>
        </div>

        <div className="mt-7 flex gap-4.25">
          {item && (
            <Button
              variant="plain"
              size="form"
              disabled={saving !== null}
              onClick={handleArchive}
              className="w-66.5 shrink-0 rounded-field border-[1.5px]! border-archive-border! bg-white text-archive-ink! shadow-raised hover:bg-red-50"
            >
              {saving === 'archive' ? 'Archiving...' : 'Archive'}
            </Button>
          )}
          <Button variant="navy" size="form" disabled={saving !== null} className="min-w-0 flex-1 rounded-field" onClick={handleSubmit}>
            {saving === 'save' ? 'Saving...' : item ? 'Save Changes' : 'Add item'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
