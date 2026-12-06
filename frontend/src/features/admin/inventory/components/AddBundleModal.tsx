import { useEffect, useState } from 'react';
import { Button } from '../../../../components/Button';
import { ExitTab } from '../../../../components/ExitTab';
import { Modal } from '../../../../components/Modal';
import {
  createBundle,
  deleteBundle,
  fetchInventoryItems,
  toUiInventoryItem,
  updateBundle,
  type toUiBundle,
} from '../../../../services/inventoryApi';
import { BundleContentRow } from './BundleContentRow';
import { CatalogItemCard } from './CatalogItemCard';
import { FormField } from './FormField';

type LoadedUiItem = ReturnType<typeof toUiInventoryItem>;
type EditableBundle = ReturnType<typeof toUiBundle>;

interface AddBundleModalProps {
  bundle?: EditableBundle;
  onClose: () => void;
  onSaved: () => void;
}

const TITLE_ID = 'add-bundle-title';
const INPUT_BOX =
  'h-13 w-full rounded-field border-[0.5px] border-black/17 bg-field-fill px-5 text-base font-bold text-legend-ink shadow-raised outline-none placeholder:text-legend-ink/36 focus:border-navy';

/** Add / Edit bundle popup over the Bundles tab, wired to Spring Boot API. */
export function AddBundleModal({ bundle, onClose, onSaved }: AddBundleModalProps) {
  const [catalog, setCatalog] = useState<LoadedUiItem[]>([]);
  const [selected, setSelected] = useState<Record<number, { checked: boolean; qty: number }>>({});
  const [bundleCode, setBundleCode] = useState(
    bundle?.bundleCode ?? `BND-${Date.now().toString().slice(-4)}`,
  );
  const [name, setName] = useState(bundle?.name ?? '');
  const [description, setDescription] = useState(bundle?.description ?? '');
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

  const toggleItem = (backendId: number) => {
    setSelected((prev) => ({
      ...prev,
      [backendId]: {
        checked: !prev[backendId]?.checked,
        qty: prev[backendId]?.qty ?? 1,
      },
    }));
  };

  const updateItemQty = (backendId: number, qty: number) => {
    setSelected((prev) => ({
      ...prev,
      [backendId]: {
        checked: prev[backendId]?.checked ?? true,
        qty,
      },
    }));
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError('Bundle name is required.');
      return;
    }
    if (!bundleCode.trim()) {
      setError('Bundle code is required.');
      return;
    }
    if (contents.length === 0) {
      setError('Select at least one item from the catalog.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const payload = {
        bundleCode: bundleCode.trim(),
        name: name.trim(),
        description: description.trim(),
        items: contents.map((item) => ({
          itemId: item.backendId,
          quantityRequired: selected[item.backendId]?.qty ?? 1,
        })),
      };
      if (bundle) {
        await updateBundle(bundle.backendId, payload);
      } else {
        await createBundle(payload);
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
    <Modal onClose={onClose} labelledBy={TITLE_ID} tinted>
      <div className="relative flex h-197.5 w-302.5 rounded-form bg-white pt-10 pr-9 pb-13.25 pl-8.75">
        <ExitTab onExit={onClose} className="absolute top-16 left-full" />

        <section className="flex w-160 flex-col">
          <p className="text-base leading-tight font-bold text-legend-ink/57">BUNDLE RECORDS</p>
          <h2 id={TITLE_ID} className="text-form-title leading-tight font-bold text-legend-ink">
            {bundle ? 'Edit bundle' : 'Add bundle'}
          </h2>

          {error && (
            <div className="mt-3 rounded-info border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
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
            <FormField label="Description">
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Food, water, and hygiene supplies"
                className={INPUT_BOX}
              />
            </FormField>
          </div>

          <h3 className="mt-6 text-xl leading-tight font-bold text-navy">Bundle contents</h3>
          <p className="mt-1 text-sm text-catalog-ink">Checked items are included. Quantities are per bundle.</p>
          <ul className="mt-3.5 flex flex-1 flex-col gap-2 overflow-y-auto pr-1">
            {contents.length === 0 ? (
              <li className="text-sm text-hint-ink">No items selected yet. Check items on the right.</li>
            ) : (
              contents.map((item) => (
                <BundleContentRow
                  key={item.id}
                  name={item.name}
                  perBundle={selected[item.backendId]?.qty ?? 1}
                  unit={item.unit}
                />
              ))
            )}
          </ul>

          <div className="mt-6 flex gap-3.75">
            {!bundle && (
              <Button variant="plain" size="form" className="w-67.25" onClick={onClose}>
                Cancel
              </Button>
            )}
            {bundle && (
              <Button
                variant="plain"
                size="form"
                className="w-48 border border-red-300 text-red-700 hover:bg-red-50"
                onClick={handleDelete}
              >
                {saving ? '...' : 'Delete'}
              </Button>
            )}
            <Button variant="navy" size="form" className="flex-1" onClick={handleSubmit}>
              {saving ? 'Saving...' : bundle ? 'Save Changes' : 'Add bundle'}
            </Button>
          </div>
        </section>

        <div className="mx-8.5 w-px self-stretch bg-catalog-border" />

        <section className="flex w-107.5 flex-col">
          <p className="text-xs leading-tight font-bold text-catalog-ink">INVENTORY</p>
          <h2 className="mt-1 text-headline leading-tight font-bold text-navy">Item catalog</h2>
          <p className="mt-2 text-sm text-catalog-ink">Select multiple items. Set quantities per bundle.</p>
          <ul className="mt-5 flex flex-1 flex-col gap-3 overflow-y-auto pr-1">
            {catalog.map((item) => (
              <li key={item.id}>
                <CatalogItemCard
                  item={item}
                  perBundle={selected[item.backendId]?.qty ?? 1}
                  checked={selected[item.backendId]?.checked ?? false}
                  onToggle={() => toggleItem(item.backendId)}
                  onChangeQty={(qty) => updateItemQty(item.backendId, qty)}
                />
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-catalog-ink">Max producible bundles is computed from available stock.</p>
        </section>
      </div>
    </Modal>
  );
}
