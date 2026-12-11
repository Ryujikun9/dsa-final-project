import { useEffect, useState } from 'react';
import closeIcon from '../../../../assets/close.svg';
import checkIcon from '../../../../assets/admin/queue/check-white.svg';
import { ITEM_CATEGORY_CHIPS, ITEM_STATUS_LABEL } from '../../../../data/admin/inventory';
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
import { MobileFormScreen } from './MobileFormScreen';
import { MobileStepper } from './MobileStepper';

type LoadedUiItem = ReturnType<typeof toUiInventoryItem>;
type EditableBundle = ReturnType<typeof toUiBundle>;

interface MobileAddBundleProps {
  bundle?: EditableBundle;
  onClose: () => void;
  onSaved: () => void;
}

const TITLE_ID = 'mobile-add-bundle-title';
const INPUT_CLASS =
  'h-11.5 w-full rounded-card border border-mobile-tab-border bg-inv-page px-2.75 text-inv-base text-inv-ink outline-none focus:border-inv-link placeholder:text-mobile-tab-text';

/** Add / Edit bundle on mobile, wired to Spring Boot API. */
export function MobileAddBundle({ bundle, onClose, onSaved }: MobileAddBundleProps) {
  const [catalog, setCatalog] = useState<LoadedUiItem[]>([]);
  const [selected, setSelected] = useState<Record<number, { checked: boolean; qty: number }>>({});
  const [bundleCode, setBundleCode] = useState(bundle?.bundleCode ?? `BND-${Date.now().toString().slice(-4)}`);
  const [name, setName] = useState(bundle?.name ?? '');
  const [description, setDescription] = useState(bundle?.description ?? '');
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
    <MobileFormScreen
      titleId={TITLE_ID}
      onClose={onClose}
      closeButton={
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-6 right-4 flex size-11 cursor-pointer items-center justify-center rounded-card border border-mobile-tab-border bg-white hover:bg-inv-page"
        >
          <img src={closeIcon} alt="" className="size-3" />
        </button>
      }
      footer={
        <>
          {!bundle ? (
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
            {saving ? 'Saving...' : bundle ? 'Save Changes' : `Add ${quantity} ${quantity === 1 ? 'bundle' : 'bundles'}`}
          </button>
        </>
      }
    >
      <header className="flex flex-col gap-1 pr-14">
        <p className="text-inv-2xs font-bold tracking-[1.05px] text-mobile-tab-text">BUNDLE RECORDS</p>
        <h2 id={TITLE_ID} className="text-inv-title font-bold tracking-[-0.7px] text-inv-ink">
          {bundle ? 'Edit bundle' : 'Add bundle'}
        </h2>
      </header>

      {error && (
        <div className="rounded-[12px] border border-red-300 bg-red-50 px-3 py-2 text-inv-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-[14px] border border-mobile-tab-border bg-white p-3.5">
        <label className="flex flex-col gap-2">
          <span className="text-inv-sm font-semibold text-inv-ink">Bundle name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setName((prev) => formatUniformName(prev))}
            placeholder="e.g. Family Relief Bundle"
            className={INPUT_CLASS}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-inv-sm font-semibold text-inv-ink">Bundle code</span>
          <input
            value={bundleCode}
            disabled={Boolean(bundle)}
            onChange={(e) => setBundleCode(e.target.value)}
            placeholder="e.g. BND-FFP-01"
            className={`${INPUT_CLASS} disabled:opacity-60`}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-inv-sm font-semibold text-inv-ink">Description</span>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Food, water, and hygiene supplies"
            className={INPUT_CLASS}
          />
        </label>
        <div className="flex flex-col gap-2">
          <span className="text-inv-sm font-semibold text-inv-ink">
            {bundle ? `Make more bundles (${bundle.count} available)` : 'Bundle quantity'}
          </span>
          <MobileStepper
            label="Bundle quantity"
            value={quantity}
            min={minQuantity}
            onChange={(next) => setQuantity(Math.max(minQuantity, next))}
          />
        </div>
        <p className={`text-inv-xs ${quantity > maxProducible ? 'font-bold text-red-700' : 'text-mobile-tab-text'}`}>
          {contents.length === 0
            ? 'Select items to see how many bundles current stock can make.'
            : `Current stock can make up to ${maxProducible} bundle(s). Assembling deducts items from inventory.`}
        </p>
      </div>

      <section aria-labelledby="catalog-title" className="flex flex-col gap-2">
        <div className="flex flex-col gap-1">
          <p className="text-inv-2xs font-bold tracking-[1.05px] text-mobile-tab-text">INVENTORY</p>
          <h3 id="catalog-title" className="text-xl leading-6 font-bold text-inv-ink">
            Item catalog
          </h3>
          <p className="text-inv-sm text-mobile-tab-text">Select multiple items. Set quantities per bundle.</p>
        </div>
        <ul className="flex flex-col gap-2">
          {catalog.map((item) => {
            const pick = selected[item.backendId] ?? { checked: false, qty: 1 };
            const unavailable = item.status === 'no-stock' || item.status === 'expired';
            const category = ITEM_CATEGORY_CHIPS.find((chip) => chip.key === item.category)?.label ?? item.category;
            return (
              <li key={item.id} className="flex flex-col gap-2 rounded-[14px] border border-mobile-tab-border bg-white p-3">
                <div className="flex gap-3">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={pick.checked}
                    aria-label={item.name}
                    disabled={unavailable && !pick.checked}
                    onClick={() => toggleItem(item.backendId)}
                    className={`mt-0.5 flex size-5.5 shrink-0 cursor-pointer items-center justify-center rounded-[5px] border-[1.5px] disabled:cursor-not-allowed ${
                      pick.checked ? 'border-navy bg-navy' : 'border-mobile-tab-border bg-white'
                    }`}
                  >
                    {pick.checked && <img src={checkIcon} alt="" className="size-3.5" />}
                  </button>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <p className={`text-inv-base font-bold ${unavailable ? 'text-mobile-tab-text' : 'text-inv-ink'}`}>{item.name}</p>
                    <p className="text-inv-2xs whitespace-pre text-mobile-tab-text">
                      {item.sku}  ·  {category}
                    </p>
                    <p className="text-inv-2xs text-mobile-tab-text">
                      {item.quantity} {item.unit} · {ITEM_STATUS_LABEL[item.status]}
                    </p>
                  </div>
                </div>
                {unavailable && !pick.checked ? (
                  <p className="text-inv-xs text-mobile-tab-text">
                    {item.status === 'expired' ? 'Expired · cannot be bundled' : 'Unavailable until restocked'}
                  </p>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-inv-xs text-mobile-tab-text">
                      {unavailable ? 'Out of stock · uncheck to remove' : 'Qty per bundle'}
                    </span>
                    <div className="w-36">
                      <MobileStepper
                        label={`${item.name} per bundle`}
                        value={pick.qty}
                        unit={item.unit}
                        min={1}
                        max={Math.max(1, getMaxPerBundle(item))}
                        onChange={(qty) => updateItemQty(item.backendId, qty)}
                      />
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="contents-title" className="flex flex-col gap-2 rounded-[14px] border border-mobile-tab-border bg-white p-3.5">
        <h3 id="contents-title" className="text-inv-heading font-bold text-inv-ink">
          Bundle contents
        </h3>
        <p className="text-inv-xs text-mobile-tab-text">Checked items are included. Quantities are per bundle.</p>
        {contents.length > 0 ? (
          <ul className="flex flex-col gap-1.5">
            {contents.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-2 rounded-card bg-inv-page px-3 py-2 text-inv-sm">
                <span className="min-w-0 flex-1 font-bold text-inv-ink">{item.name}</span>
                <span className="shrink-0 text-inv-xs text-mobile-tab-text tabular-nums">
                  {selected[item.backendId]?.qty ?? 1} {item.unit} / bundle
                </span>
                <button
                  type="button"
                  onClick={() => toggleItem(item.backendId)}
                  aria-label={`Remove ${item.name}`}
                  className="ml-1 flex size-6 cursor-pointer items-center justify-center rounded-full text-sm font-bold text-mobile-tab-text hover:bg-red-50 hover:text-red-700"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-inv-xs text-mobile-tab-text">No items selected yet.</p>
        )}
      </section>
    </MobileFormScreen>
  );
}
