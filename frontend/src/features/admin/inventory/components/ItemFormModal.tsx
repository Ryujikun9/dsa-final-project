import { useEffect, useMemo, useRef, useState } from 'react';
import calendarIcon from '../../../../assets/admin/inventory/calendar.svg';
import { Button } from '../../../../components/Button';
import { ExitTab } from '../../../../components/ExitTab';
import { Modal } from '../../../../components/Modal';
import { ITEM_GROUPS, SUPPLIER_SUGGESTIONS, itemGroupOf } from '../../../../data/admin/inventory';
import {
  LEVEL_KEY,
  adjustInventoryStock,
  createInventoryItem,
  fetchCategoryOptions,
  updateInventoryItem,
  type BackendItemCategory,
  type CategoryOptions,
  type ItemSpecPayload,
  type LevelField,
  type PackagingField,
  type toUiInventoryItem,
} from '../../../../services/inventoryApi';
import { archiveItem } from '../../../../services/inventoryArchive';
import { formatUniformName } from '../../../../utils/formatName';
import { FormField } from './FormField';
import { ComboPicker, SelectPicker } from './PickerField';

export type EditableItem = ReturnType<typeof toUiInventoryItem>;

interface ItemFormModalProps {
  /** The row being edited (Figma 2370:6011 Edit Item); omit for Add new item (Figma 2370:5952). */
  item?: EditableItem;
  onClose: () => void;
  onSaved: () => void;
}

/** Container value for a supply given per piece (no box or case); the backend clears the container. */
const PER_PIECE = 'none';
const TITLE_ID = 'item-form-title';
const INPUT_BOX =
  'h-control w-full rounded-field border-[0.5px] border-black/17 bg-field-fill px-control-x py-control-y type-input font-bold text-legend-ink/80 shadow-raised outline-none placeholder:text-legend-ink/36 focus:border-navy disabled:opacity-60';

/** The category schema rarely changes, so it is loaded once per page visit. */
let optionsRequest: Promise<CategoryOptions> | null = null;
function loadCategoryOptions(): Promise<CategoryOptions> {
  optionsRequest ??= fetchCategoryOptions().catch((err) => {
    optionsRequest = null;
    throw err;
  });
  return optionsRequest;
}

type Levels = Record<LevelField, string>;
const EMPTY_LEVELS: Levels = { SUBCATEGORY: '', PRODUCT_TYPE: '', VARIANT: '', BRAND: '' };

const text = (value: string | null | undefined) => value ?? '';
const numberText = (value: number | null | undefined) => (value == null ? '' : String(value));
const parseNumber = (value: string) => (value.trim() === '' ? null : Number(value));

/**
 * Add new item / Edit Item popup over the Items tab.
 * The fields follow the backend's category schema (GET /category-options): each category has its own
 * classification levels (e.g. Food: Type, Product, Variant, Brand), base units, and the packaging each
 * unit needs (container and units per container, content per unit, pieces, dimensions or size).
 * Every supply is its own row; adding the exact same supply again (same product, supplier and expiry)
 * adds to its existing row.
 */
export function ItemFormModal({ item, onClose, onSaved }: ItemFormModalProps) {
  const raw = item?.raw;
  const [schema, setSchema] = useState<CategoryOptions | null>(null);
  const [category, setCategory] = useState<BackendItemCategory>(
    item ? itemGroupOf(item.backendCategory).backend : ITEM_GROUPS[0].backend,
  );
  const [levels, setLevels] = useState<Levels>({
    SUBCATEGORY: text(raw?.subcategory),
    PRODUCT_TYPE: text(raw?.productType),
    VARIANT: text(raw?.productVariant),
    BRAND: text(raw?.brand),
  });
  const [name, setName] = useState(item?.baseName ?? '');
  const [expirationDate, setExpirationDate] = useState(item?.rawExpiration ?? '');
  const dateRef = useRef<HTMLInputElement>(null);
  const [unitChoice, setUnit] = useState(raw?.unit ?? '');
  // A saved supply without a container was given per piece.
  const [containerType, setContainerType] = useState(raw ? text(raw.containerType) || PER_PIECE : '');
  const [unitsPerContainer, setUnitsPerContainer] = useState(numberText(raw?.unitsPerContainer));
  const [packageSize, setPackageSize] = useState(numberText(raw?.packageSize));
  const [packageSizeUnit, setPackageSizeUnit] = useState(text(raw?.packageSizeUnit));
  const [piecesPerUnit, setPiecesPerUnit] = useState(numberText(raw?.piecesPerUnit));
  const [size, setSize] = useState(text(raw?.itemSize));
  const [widthMeters, setWidthMeters] = useState(numberText(raw?.widthMeters));
  const [lengthMeters, setLengthMeters] = useState(numberText(raw?.lengthMeters));
  const [quantity, setQuantity] = useState(String(item?.quantity ?? 0));
  const [lowStockThreshold, setLowStockThreshold] = useState(String(item?.lowStockThreshold ?? 10));
  const [supplier, setSupplier] = useState(item?.supplier ?? '');
  const [saving, setSaving] = useState<'save' | 'archive' | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadCategoryOptions()
      .then((loaded) => {
        if (active) setSchema(loaded);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load item categories');
      });
    return () => {
      active = false;
    };
  }, []);

  const categorySchema = schema?.categories.find((c) => c.value === category);
  const categoryLevels = useMemo(() => categorySchema?.levels ?? [], [categorySchema]);
  const baseUnits = categorySchema?.baseUnits ?? [];
  // A new item uses the category's first unit until one is picked.
  const unit =
    !item && categorySchema && !baseUnits.some((r) => r.baseUnit === unitChoice) ? (baseUnits[0]?.baseUnit ?? '') : unitChoice;
  const rule = baseUnits.find((r) => r.baseUnit === unit);
  const needs = (field: PackagingField) => Boolean(rule?.requires.includes(field));
  // Boxes or cases were picked; Per piece (or nothing yet chosen) counts single units.
  const inContainers = needs('CONTAINER') && containerType !== '' && containerType !== PER_PIECE;
  const needsExpiration = categorySchema?.requiresExpiration ?? false;
  const unitChoices = baseUnits.map((r) => r.baseUnit);
  if (unit && !unitChoices.includes(unit)) unitChoices.unshift(unit);

  /** Options for a level: saved values of this category at this depth, narrowed by the parent level's value. */
  const optionsFor = (depth: number, parentDepth: number): string[] => {
    if (!schema) return [];
    const parentField = categoryLevels.find((level) => level.depth === parentDepth)?.field;
    const parentValue = parentField ? levels[parentField].trim().toLowerCase() : '';
    return schema.options
      .filter((o) => o.category === category && o.depth === depth)
      .filter((o) => parentDepth === 0 || !parentValue || o.parentValue.toLowerCase() === parentValue)
      .map((o) => o.value)
      .filter((value, index, all) => all.indexOf(value) === index);
  };

  /** Setting a level clears the levels that depend on it. */
  const changeLevel = (field: LevelField, value: string) => {
    const depth = categoryLevels.find((level) => level.field === field)?.depth ?? 0;
    setLevels((prev) => {
      const next = { ...prev, [field]: value };
      const cleared = new Set([depth]);
      for (const level of categoryLevels) {
        if (cleared.has(level.parentDepth)) {
          next[level.field] = '';
          cleared.add(level.depth);
        }
      }
      return next;
    });
  };

  const changeCategory = (next: BackendItemCategory) => {
    setCategory(next);
    setLevels(EMPTY_LEVELS);
    setUnit(schema?.categories.find((c) => c.value === next)?.baseUnits[0]?.baseUnit ?? '');
    setContainerType('');
    setUnitsPerContainer('');
    setPackageSize('');
    setPackageSizeUnit('');
    setPiecesPerUnit('');
    setSize('');
    setWidthMeters('');
    setLengthMeters('');
  };

  const handleSubmit = async () => {
    const trimmedName = formatUniformName(name);
    const trimmedSupplier = supplier.trim();
    const parsedQty = Number.parseInt(quantity, 10);
    const parsedThreshold = Number.parseInt(lowStockThreshold, 10);

    if (!trimmedName) return setError('Item name is required.');
    setName(trimmedName);
    if (Number.isNaN(parsedQty) || parsedQty < 0) return setError('Stock quantity must be 0 or greater.');
    if (Number.isNaN(parsedThreshold) || parsedThreshold < 0) {
      return setError('Low stock threshold must be 0 or greater.');
    }
    if (needsExpiration && !expirationDate) {
      return setError(`Expiration date is required for ${categorySchema?.label ?? 'this category'} items.`);
    }
    if (!trimmedSupplier) return setError('Supplier is required.');
    if (needs('CONTAINER') && !containerType) return setError('Pick a container, or No container if it came loose.');

    // Only the levels and packaging this category and unit use are sent.
    const spec: ItemSpecPayload = {};
    for (const level of categoryLevels) spec[LEVEL_KEY[level.field]] = levels[level.field].trim() || null;
    if (needs('CONTAINER')) {
      spec.containerType = containerType || null;
      // Per piece sends "none", so an edit also drops a container saved before.
      spec.unitsPerContainer = inContainers ? parseNumber(unitsPerContainer) : null;
    }
    if (needs('CONTENT')) {
      spec.packageSize = parseNumber(packageSize);
      spec.packageSizeUnit = packageSizeUnit || null;
    }
    if (needs('PIECES_PER_UNIT')) spec.piecesPerUnit = parseNumber(piecesPerUnit);
    if (needs('SIZE')) spec.size = size || null;
    if (needs('DIMENSIONS')) {
      spec.widthMeters = parseNumber(widthMeters);
      spec.lengthMeters = parseNumber(lengthMeters);
    }

    setSaving('save');
    setError(null);
    try {
      if (item) {
        await updateInventoryItem(item.backendId, {
          ...spec,
          category,
          name: trimmedName,
          unit,
          lowStockThreshold: parsedThreshold,
          expirationDate: expirationDate || null,
          supplier: trimmedSupplier,
        });
        const delta = parsedQty - item.quantity;
        if (delta !== 0) {
          await adjustInventoryStock(item.backendId, {
            adjustmentQuantity: delta,
            remarks: 'Stock corrected in Edit Item',
          });
        }
      } else {
        await createInventoryItem({
          ...spec,
          category,
          name: trimmedName,
          quantity: parsedQty,
          // With a container, stock is entered as an amount of containers.
          quantityUnit: inContainers ? 'CONTAINER' : 'BASE_UNIT',
          unit,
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

  const containerName = inContainers ? containerType : 'container';

  /** Stock quantity: on add, counted in containers (default) or single units when the item has a container. */
  const stockQuantityField = (
    <FormField
      label={
        !item && inContainers ? `Amount of ${containerName}` : `Stock quantity (${unit || 'units'})`
      }
    >
      <input type="number" min={0} value={quantity} onChange={(e) => setQuantity(e.target.value)} className={INPUT_BOX} />
    </FormField>
  );
  const numberInput = (value: string, onChange: (next: string) => void, placeholder: string, step = '1') => (
    <input
      type="number"
      min={0}
      step={step}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={INPUT_BOX}
    />
  );

  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} tinted contained>
      <div className="relative flex max-h-[94vh] w-177.5 flex-col rounded-form bg-white px-8.75 pt-11.5 pb-7.5">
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

        <div className="mt-6 grid min-h-0 grid-cols-2 gap-x-7.5 gap-y-5 overflow-y-auto px-1 pb-1">
          <FormField label="Category">
            <SelectPicker value={category} onChange={(v) => changeCategory(v as BackendItemCategory)}>
              {ITEM_GROUPS.map((g) => (
                <option key={g.backend} value={g.backend}>
                  {g.label}
                </option>
              ))}
            </SelectPicker>
          </FormField>
          {categoryLevels.map((level) => (
            <FormField key={level.field} label={level.label}>
              <ComboPicker
                value={levels[level.field]}
                onChange={(v) => changeLevel(level.field, v)}
                options={optionsFor(level.depth, level.parentDepth)}
                placeholder={`Select or type a ${level.label.toLowerCase()}`}
              />
            </FormField>
          ))}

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
            <input type="text" value={item?.sku ?? ''} disabled placeholder="Generated when saved" className={INPUT_BOX} />
          </FormField>
          <FormField label={needsExpiration ? 'Expiration Date' : 'Expiration Date (optional)'}>
            <span className="relative block">
              <input
                ref={dateRef}
                type="date"
                required={needsExpiration}
                value={expirationDate}
                onChange={(e) => setExpirationDate(e.target.value)}
                className={`${INPUT_BOX} pr-10 [&::-webkit-calendar-picker-indicator]:hidden`}
              />
              {/* The calendar icon opens the browser's date picker. */}
              <button
                type="button"
                aria-label="Set expiration date"
                title="Set expiration date"
                onClick={() => {
                  const input = dateRef.current;
                  if (!input) return;
                  input.focus();
                  input.showPicker?.();
                }}
                className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full hover:bg-navy/10"
              >
                <img src={calendarIcon} alt="" className="size-4.5" />
              </button>
            </span>
          </FormField>

          {/* Container comes first: stock usually arrives as boxes or packs, then the unit inside them. */}
          {needs('CONTAINER') && (
            <FormField label="Container">
              <SelectPicker value={containerType} onChange={setContainerType}>
                <option value="">Select a container</option>
                <option value={PER_PIECE}>No container</option>
                {rule?.containerTypes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </SelectPicker>
            </FormField>
          )}
          {/* With a container, the amount of stock sits beside it. */}
          {needs('CONTAINER') && stockQuantityField}
          <FormField label="Unit">
            <SelectPicker value={unit} onChange={setUnit}>
              {unitChoices.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </SelectPicker>
          </FormField>
          {needs('CONTENT') && (
            <FormField label={rule?.contentLabel ?? 'Content per unit'}>
              <span className="flex gap-2">
                {numberInput(packageSize, setPackageSize, 'e.g. 150', 'any')}
                <span className="w-28 shrink-0">
                  <SelectPicker value={packageSizeUnit} onChange={setPackageSizeUnit}>
                    <option value="">Unit</option>
                    {rule?.contentUnits.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </SelectPicker>
                </span>
              </span>
            </FormField>
          )}
          {inContainers && (
            <FormField label={`${unit || 'Units'} per ${containerName}`}>
              {numberInput(unitsPerContainer, setUnitsPerContainer, 'e.g. 24')}
            </FormField>
          )}
          {needs('PIECES_PER_UNIT') && (
            <FormField label={`Pieces per ${unit || 'unit'}`}>{numberInput(piecesPerUnit, setPiecesPerUnit, 'e.g. 10')}</FormField>
          )}
          {needs('SIZE') && (
            <FormField label="Size">
              <SelectPicker value={size} onChange={setSize}>
                <option value="">Select a size</option>
                {schema?.clothingSizes.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </SelectPicker>
            </FormField>
          )}
          {needs('DIMENSIONS') && (
            <>
              <FormField label="Width (m)">{numberInput(widthMeters, setWidthMeters, 'e.g. 4', 'any')}</FormField>
              <FormField label="Length (m)">{numberInput(lengthMeters, setLengthMeters, 'e.g. 6', 'any')}</FormField>
            </>
          )}

          {!needs('CONTAINER') && stockQuantityField}
          <FormField label={`Low stock threshold (${unit || 'units'})`}>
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
              <ComboPicker value={supplier} onChange={setSupplier} options={SUPPLIER_SUGGESTIONS} placeholder="Government" />
            </FormField>
          </div>
          <p className="col-span-2 -mt-2 text-caption text-legend-ink/60">
            The threshold applies to the whole product (all its supplies and brands). Adding the same product from
            the same supplier with the same expiration date adds to its existing row.
          </p>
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
          <Button
            variant="navy"
            size="form"
            disabled={saving !== null || !schema}
            className="min-w-0 flex-1 rounded-field"
            onClick={handleSubmit}
          >
            {saving === 'save' ? 'Saving...' : item ? 'Save Changes' : 'Add item'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
