import { useEffect, useState } from 'react';
import { Button } from '../../../../components/Button';
import { ExitTab } from '../../../../components/ExitTab';
import { Modal } from '../../../../components/Modal';
import {
  assembleBundle,
  createBundle,
  deleteBundle,
  fetchInventoryItems,
  toUiInventoryItem,
  updateBundle,
  type toUiBundle,
} from '../../../../services/inventoryApi';
import { formatUniformName } from '../../../../utils/formatName';
import { BundleContentRow } from './BundleContentRow';
import { CatalogItemCard } from './CatalogItemCard';
import { FormField } from './FormField';
import { QuantityStepper } from './QuantityStepper';

type LoadedUiItem = ReturnType<typeof toUiInventoryItem>;
type EditableBundle = ReturnType<typeof toUiBundle>;

interface AddBundleModalProps {
  bundle?: EditableBundle;
  onClose: () => void;
  onSaved: () => void;
}

const TITLE_ID = 'add-bundle-title';
const INPUT_BOX =
  'h-control w-full rounded-field border-[0.5px] border-black/17 bg-field-fill px-control-x py-control-y type-input shadow-raised outline-none placeholder:text-input-placeholder focus:border-navy';

/** Add / Edit bundle popup over the Bundles tab, wired to Spring Boot API. */
export function AddBundleModal({ bundle, onClose, onSaved }: AddBundleModalProps) {
  const [catalog, setCatalog] = useState<LoadedUiItem[]>([]);
  const [selected, setSelected] = useState<Record<number, { checked: boolean; qty: number }>>({});
  // Lazy, so the suggested code is picked once rather than on every render.
  const [bundleCode, setBundleCode] = useState(() => bundle?.bundleCode ?? `BND-${Date.now().toString().slice(-4)}`);
  const [name, setName] = useState(bundle?.name ?? '');
  const [description, setDescription] = useState(bundle?.description ?? '');
  // Add: number of bundles to assemble now. Edit: additional bundles to assemble on save.
  const [quantity, setQuantity] = useState(bundle ? 0 : 1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadCatalog() {
      try {
        const items = await fetchInventoryItems();
        if (!active) return;
        const mapped = items.map(toUiInventoryItem);
        setCatalog(mapped);

        const initial: Record<number, { checked: boolean; qty: number }> = {};
        for (const item of mapped) {
          const existing = bundle?.recipeItems.find((ri) => ri.item?.id === item.backendId);
          initial[item.backendId] = existing
            ? { checked: true, qty: existing.quantityRequired }
            : { checked: false, qty: 1 };
        }
        setSelected(initial);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load inventory catalog');
      }
    }
    void loadCatalog();
    return () => {
      active = false;
    };
  }, [bundle]);

  const contents = catalog.filter((item) => selected[item.backendId]?.checked);
  const minQuantity = bundle ? 0 : 1;
  const assembledCount = bundle?.count ?? 0;

  const getOriginalQty = (backendId: number) =>
    bundle?.recipeItems.find((ri) => ri.item?.id === backendId)?.quantityRequired ?? 0;

  const getMaxPerBundle = (item: LoadedUiItem) => {
    const oldQty = getOriginalQty(item.backendId);
    const totalAvailable = item.quantity + oldQty * assembledCount;
    const totalBundles = assembledCount + quantity;
    return totalBundles > 0 ? Math.floor(totalAvailable / totalBundles) : totalAvailable;
  };

  // Greedy bottleneck on the client: how many more bundles current stock allows for the checked recipe.
  const maxProducible =
    contents.length === 0
      ? 0
      : Math.max(
          0,
          Math.min(
            ...contents.map((item) => {
              const newQty = Math.max(1, selected[item.backendId]?.qty ?? 1);
              const oldQty = getOriginalQty(item.backendId);
              const availableAfterEdit = item.quantity + (oldQty - newQty) * assembledCount;
              return Math.floor(availableAfterEdit / newQty);
            }),
          ),
        );

  const toggleItem = (backendId: number) => {
    const item = catalog.find((c) => c.backendId === backendId);
    const currentlyChecked = Boolean(selected[backendId]?.checked);

    if (!currentlyChecked && item) {
      if (item.status === 'no-stock' || item.status === 'expired' || item.quantity <= 0) {
        setError(`Cannot add "${item.name}": item is ${item.status === 'expired' ? 'expired' : 'out of stock'}.`);
        return;
      }
      const perBundle = Math.max(1, selected[backendId]?.qty ?? 1);
      const maxAllowed = getMaxPerBundle(item);
      if (maxAllowed < 1 || perBundle > maxAllowed) {
        setError(
          `Not enough stock for "${item.name}": ${item.quantity} ${item.unit} available, need at least ${perBundle * (assembledCount + quantity)} ${item.unit} for ${assembledCount + quantity} bundle(s).`,
        );
        return;
      }
      setError(null);
    }

    setSelected((prev) => ({
      ...prev,
      [backendId]: {
        checked: !currentlyChecked,
        qty: prev[backendId]?.qty ?? 1,
      },
    }));
  };

  const updateItemQty = (backendId: number, qty: number) => {
    const item = catalog.find((c) => c.backendId === backendId);
    const maxAllowed = item ? Math.max(1, getMaxPerBundle(item)) : qty;
    const clampedQty = Math.max(1, Math.min(qty, maxAllowed));
    setSelected((prev) => ({
      ...prev,
      [backendId]: {
        checked: prev[backendId]?.checked ?? true,
        qty: clampedQty,
      },
    }));
  };

  const handleSubmit = async () => {
    const formattedName = formatUniformName(name);
    if (!formattedName) {
      setError('Bundle name is required.');
      return;
    }
    setName(formattedName);
    if (!bundleCode.trim()) {
      setError('Bundle code is required.');
      return;
    }
    if (contents.length === 0) {
      setError('Select at least one item from the catalog.');
      return;
    }
    if (quantity < minQuantity) {
      setError('Bundle quantity must be at least 1.');
      return;
    }
    if (quantity > maxProducible) {
      setError(`Not enough stock: current stock can make at most ${maxProducible} bundle(s).`);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const payload = {
        bundleCode: bundleCode.trim(),
        name: formattedName,
        description: description.trim(),
        items: contents.map((item) => ({
          itemId: item.backendId,
          quantityRequired: selected[item.backendId]?.qty ?? 1,
        })),
      };
      if (bundle) {
        await updateBundle(bundle.backendId, payload);
        if (quantity > 0) await assembleBundle(bundle.backendId, quantity);
      } else {
        await createBundle({ ...payload, quantity });
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save bundle');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!bundle) return;
    setSaving(true);
    setError(null);
    try {
      await deleteBundle(bundle.backendId);
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete bundle');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} tinted contained>
      <div className="relative flex h-197.5 w-302.5 rounded-form bg-white pt-10 pr-9 pb-13.25 pl-8.75">
        <ExitTab onExit={onClose} className="absolute top-16 left-full" />

        <section className="flex w-160 flex-col">
          <p className="text-body leading-tight font-bold text-legend-ink/57">BUNDLE RECORDS</p>
          <h2 id={TITLE_ID} className="text-legend-ink font-heading text-display">
            {bundle ? 'Edit bundle' : 'Add bundle'}
          </h2>

          {error && (
            <div className="mt-3 rounded-info border border-red-300 bg-red-50 px-3 py-2 text-subtitle font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="mt-4 flex flex-col gap-3.5">
            <div className="grid grid-cols-2 gap-x-4">
              <FormField label="Bundle name">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => setName((prev) => formatUniformName(prev))}
                  placeholder="e.g. Family Relief Bundle"
                  className={INPUT_BOX}
                />
              </FormField>
              <FormField label="Bundle code">
                <input
                  type="text"
                  value={bundleCode}
                  disabled={Boolean(bundle)}
                  onChange={(e) => setBundleCode(e.target.value)}
                  placeholder="e.g. BND-FFP-01"
                  className={`${INPUT_BOX} disabled:opacity-60`}
                />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-x-4">
              <FormField label="Description">
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Food, water, and hygiene supplies"
                  className={INPUT_BOX}
                />
              </FormField>
              <FormField label={bundle ? `Make more bundles (${bundle.count} available)` : 'Bundle quantity'} control={false}>
                <QuantityStepper
                  value={quantity}
                  min={minQuantity}
                  onChange={(next) => setQuantity(Math.max(minQuantity, next))}
                />
              </FormField>
            </div>
            <p
              className={`-mt-1.5 text-caption ${quantity > maxProducible ? 'font-bold text-red-700' : 'text-catalog-ink'}`}
            >
              {contents.length === 0
                ? 'Select items to see how many bundles current stock can make.'
                : `Current stock can make up to ${maxProducible} bundle(s). Assembling deducts the items from inventory.`}
            </p>
          </div>

          <h3 className="mt-6 text-card-title leading-tight font-bold text-navy">Bundle contents</h3>
          <p className="mt-1 text-subtitle text-catalog-ink">Checked items are included. Quantities are per bundle.</p>
          <ul className="mt-3.5 flex flex-1 flex-col gap-2 overflow-y-auto pr-1">
            {contents.length === 0 ? (
              <li className="text-subtitle text-hint-ink">No items selected yet. Check items on the right.</li>
            ) : (
              contents.map((item) => (
                <BundleContentRow
                  key={item.id}
                  name={item.name}
                  perBundle={selected[item.backendId]?.qty ?? 1}
                  unit={item.unit}
                  onRemove={() => toggleItem(item.backendId)}
                />
              ))
            )}
          </ul>

          <div className="mt-6 flex gap-3.75">
            {!bundle && (
              <Button variant="plain" size="form" className="min-w-0 flex-1 basis-0" onClick={onClose}>
                Cancel
              </Button>
            )}
            {bundle && (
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
              {saving ? 'Saving...' : bundle ? 'Save Changes' : `Add ${quantity} ${quantity === 1 ? 'bundle' : 'bundles'}`}
            </Button>
          </div>
        </section>

        <div className="mx-8.5 w-px self-stretch bg-catalog-border" />

        <section className="flex w-107.5 flex-col">
          <p className="text-caption leading-tight font-bold text-catalog-ink">INVENTORY</p>
          <h2 className="mt-1 text-display leading-tight font-bold text-navy">Item catalog</h2>
          <p className="mt-2 text-subtitle text-catalog-ink">Select multiple items. Set quantities per bundle.</p>
          <ul className="mt-5 flex flex-1 flex-col gap-3 overflow-y-auto pr-1">
            {catalog.map((item) => (
              <li key={item.id}>
                <CatalogItemCard
                  item={item}
                  perBundle={selected[item.backendId]?.qty ?? 1}
                  maxPerBundle={Math.max(1, getMaxPerBundle(item))}
                  checked={selected[item.backendId]?.checked ?? false}
                  onToggle={() => toggleItem(item.backendId)}
                  onChangeQty={(qty) => updateItemQty(item.backendId, qty)}
                />
              </li>
            ))}
          </ul>
          <p className="mt-4 text-caption text-catalog-ink">Stock shown is current inventory; it is deducted when bundles are assembled.</p>
        </section>
      </div>
    </Modal>
  );
}
