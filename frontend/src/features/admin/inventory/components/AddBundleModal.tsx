import { useEffect, useState } from 'react';
import { Button } from '../../../../components/Button';
import { ExitTab } from '../../../../components/ExitTab';
import { Modal } from '../../../../components/Modal';
import {
  assembleBundle,
  createBundle,
  fetchInventoryItems,
  toUiInventoryItem,
  updateBundle,
  type toUiBundle,
} from '../../../../services/inventoryApi';
import searchIcon from '../../../../assets/admin/inventory/catalog-search.svg';
import { BUNDLE_TEMPLATES } from '../../../../data/admin/inventory';
import { archiveBundle } from '../../../../services/inventoryArchive';
import { formatUniformName } from '../../../../utils/formatName';
import { BundleContentRow } from './BundleContentRow';
import { CatalogItemCard } from './CatalogItemCard';
import { FormField } from './FormField';
import { ComboPicker } from './PickerField';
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

/**
 * Add bundle (Figma 2370:7236) / Edit bundle (Figma 2370:7352) popup over the Bundles tab.
 * Left: bundle template, code, description, batch size and the chosen contents. Right: the item catalog.
 */
export function AddBundleModal({ bundle, onClose, onSaved }: AddBundleModalProps) {
  const [catalog, setCatalog] = useState<LoadedUiItem[]>([]);
  const [selected, setSelected] = useState<Record<number, { checked: boolean; qty: number }>>({});
  // Lazy, so the suggested code is picked once rather than on every render.
  const [bundleCode, setBundleCode] = useState(bundle?.bundleCode ?? '');
  // A new bundle starts from the first template; pick another or type a custom one.
  const [name, setName] = useState(bundle?.name ?? BUNDLE_TEMPLATES[0].name);
  const [description, setDescription] = useState(bundle ? bundle.description : BUNDLE_TEMPLATES[0].description);
  // Add: number of bundles to assemble now. Edit: additional bundles to assemble on save.
  const [quantity, setQuantity] = useState(bundle ? 0 : 1);
  const [saving, setSaving] = useState<'save' | 'archive' | null>(null);
  const [search, setSearch] = useState('');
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

  /** Adds or removes an item; returns false when stock does not allow adding it. */
  const toggleItem = (backendId: number): boolean => {
    const item = catalog.find((c) => c.backendId === backendId);
    const currentlyChecked = Boolean(selected[backendId]?.checked);

    if (!currentlyChecked && item) {
      if (item.status === 'no-stock' || item.status === 'expired' || item.quantity <= 0) {
        setError(`Cannot add "${item.name}": item is ${item.status === 'expired' ? 'expired' : 'out of stock'}.`);
        return false;
      }
      const perBundle = Math.max(1, selected[backendId]?.qty ?? 1);
      const maxAllowed = getMaxPerBundle(item);
      if (maxAllowed < 1 || perBundle > maxAllowed) {
        setError(
          `Not enough stock for "${item.name}": ${item.quantity} ${item.unit} available, need at least ${perBundle * (assembledCount + quantity)} ${item.unit} for ${assembledCount + quantity} bundle(s).`,
        );
        return false;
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
    return true;
  };

  const updateItemQty = (backendId: number, qty: number) => {
    const item = catalog.find((c) => c.backendId === backendId);
    // The first − / + on a card adds the item, with the same stock checks as a click.
    if (!selected[backendId]?.checked && !toggleItem(backendId)) return;
    const maxAllowed = item ? Math.max(1, getMaxPerBundle(item)) : qty;
    const clampedQty = Math.max(1, Math.min(qty, maxAllowed));
    setSelected((prev) => ({
      ...prev,
      [backendId]: {
        checked: true,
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

    setSaving('save');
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
      setSaving(null);
    }
  };

  const handleArchive = async () => {
    if (!bundle) return;
    setSaving('archive');
    setError(null);
    try {
      await archiveBundle(bundle);
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to archive bundle');
    } finally {
      setSaving(null);
    }
  };

  /** Picking a template name fills its description, unless a custom description was typed. */
  const changeName = (next: string) => {
    setName(next);
    const template = BUNDLE_TEMPLATES.find((t) => t.name === next);
    const isTemplateDescription = !description || BUNDLE_TEMPLATES.some((t) => t.description === description);
    if (template && isTemplateDescription) setDescription(template.description);
  };

  const query = search.trim().toLowerCase();
  const visibleCatalog = query
    ? catalog.filter((item) => `${item.name} ${item.sku}`.toLowerCase().includes(query))
    : catalog;

  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} tinted contained>
      <div className="relative flex h-197.5 w-302.5 rounded-form bg-white pt-10 pr-9 pb-7.5 pl-8.75">
        <ExitTab onExit={onClose} className="absolute top-18 left-full" />

        <section className="flex w-160 flex-col">
          <p className="text-body leading-tight font-bold text-legend-ink/57">BUNDLE RECORDS</p>
          <h2 id={TITLE_ID} className="font-heading text-display text-legend-ink">
            {bundle ? 'Edit bundle' : 'Add bundle'}
          </h2>

          {error && (
            <div role="alert" className="mt-3 rounded-info border border-red-300 bg-red-50 px-3 py-2 text-subtitle font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-3.5">
            <FormField label="Bundle name">
              <ComboPicker
                value={name}
                onChange={changeName}
                onBlur={() => setName((prev) => formatUniformName(prev))}
                options={BUNDLE_TEMPLATES.map((t) => t.name)}
                placeholder="Select a bundle template"
              />
            </FormField>
            <FormField label="Bundle code">
              <input
                type="text"
                value={bundleCode}
                disabled={Boolean(bundle)}
                onChange={(e) => setBundleCode(e.target.value)}
                placeholder="Enter bundle code"
                className={`${INPUT_BOX} disabled:opacity-60`}
              />
            </FormField>
            <FormField label="Description">
              <ComboPicker
                value={description}
                onChange={setDescription}
                options={BUNDLE_TEMPLATES.map((t) => t.description)}
                placeholder="Select a description"
              />
            </FormField>
            <FormField label="Bundle quantity" control={false}>
              <QuantityStepper
                value={quantity}
                min={minQuantity}
                onChange={(next) => setQuantity(Math.max(minQuantity, next))}
              />
            </FormField>
          </div>
          {(bundle || quantity > maxProducible) && contents.length > 0 && (
            <p className={`mt-2 text-caption ${quantity > maxProducible ? 'font-bold text-red-700' : 'text-catalog-ink'}`}>
              {bundle ? `${bundle.count} assembled. ` : ''}Current stock can make up to {maxProducible} more bundle(s).
            </p>
          )}

          <h3 className="mt-6 text-card-title leading-tight font-bold text-navy">Bundle contents</h3>
          <p className="mt-1 text-subtitle text-catalog-ink">Checked items are included. Quantities are per bundle.</p>
          <ul className="mt-3.5 flex flex-1 flex-col gap-2 overflow-y-auto pr-1">
            {contents.length === 0 ? (
              <li className="text-subtitle text-hint-ink">No items yet. Pick items from the catalog on the right.</li>
            ) : (
              contents.map((item) => (
                <BundleContentRow
                  key={item.id}
                  name={item.name}
                  perBundle={selected[item.backendId]?.qty ?? 1}
                  unit={item.unit}
                  onRemove={() => void toggleItem(item.backendId)}
                />
              ))
            )}
          </ul>

          <p className="mt-4 text-label text-hint-ink">Choose a bundle template; use − / + to set the batch size.</p>
          <div className="mt-6 flex gap-3.75">
            {bundle && (
              <Button
                variant="plain"
                size="form"
                disabled={saving !== null}
                onClick={handleArchive}
                className="w-70 rounded-field border-[1.5px]! border-archive-border! bg-white text-archive-ink! hover:bg-red-50"
              >
                {saving === 'archive' ? 'Archiving...' : 'Archive'}
              </Button>
            )}
            <Button
              variant="navy"
              size="form"
              disabled={saving !== null}
              className={`rounded-field ${bundle ? 'w-70' : 'flex-1'}`}
              onClick={handleSubmit}
            >
              {saving === 'save' ? 'Saving...' : bundle ? 'Save Changes' : 'Add bundle'}
            </Button>
          </div>
        </section>

        <div className="mx-8.5 w-px self-stretch bg-catalog-border" />

        <section className="flex w-107.5 flex-col">
          <p className="text-caption leading-tight font-bold text-catalog-ink">INVENTORY</p>
          <h2 className="mt-1.5 text-display leading-tight font-bold text-navy">Item catalog</h2>
          <p className="mt-2 text-subtitle text-catalog-ink">Select multiple items. Set quantities per bundle.</p>
          <label className="mt-4.5 flex h-11 items-center gap-2.5 rounded-card border border-catalog-border bg-field-fill px-3.5">
            <img src={searchIcon} alt="" className="h-4.5 w-4" />
            <span className="sr-only">Search items</span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items…"
              className="min-w-0 flex-1 bg-transparent text-subtitle text-navy outline-none placeholder:text-catalog-ink"
            />
          </label>
          <ul className="mt-4 grid flex-1 auto-rows-min grid-cols-2 gap-3.5 overflow-y-auto pr-1">
            {visibleCatalog.length === 0 ? (
              <li className="col-span-2 text-subtitle text-hint-ink">
                {catalog.length === 0 ? 'No inventory items yet.' : 'No items match your search.'}
              </li>
            ) : (
              visibleCatalog.map((item) => (
                <li key={item.id}>
                  <CatalogItemCard
                    item={item}
                    perBundle={selected[item.backendId]?.qty ?? 1}
                    maxPerBundle={Math.max(1, getMaxPerBundle(item))}
                    checked={selected[item.backendId]?.checked ?? false}
                    onToggle={() => void toggleItem(item.backendId)}
                    onChangeQty={(qty) => updateItemQty(item.backendId, qty)}
                  />
                </li>
              ))
            )}
          </ul>
          <p className="mt-4 text-caption text-catalog-ink">Batch size × item quantity must fit available stock.</p>
        </section>
      </div>
    </Modal>
  );
}
