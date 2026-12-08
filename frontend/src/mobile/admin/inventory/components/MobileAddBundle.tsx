import { useState } from 'react';
import closeIcon from '../../../../assets/close.svg';
import checkIcon from '../../../../assets/admin/queue/check-white.svg';
import { BUNDLE_CATALOG, INVENTORY_ITEMS, ITEM_CATEGORY_CHIPS, ITEM_STATUS_LABEL, NEW_BUNDLE_DRAFT, BUNDLES } from '../../../../data/admin/inventory';
import { MobileSelectField } from './MobileField';
import { MobileFormButtons, MobileFormScreen } from './MobileFormScreen';
import { MobileStepper } from './MobileStepper';

const TITLE_ID = 'mobile-add-bundle-title';

const CATALOG = BUNDLE_CATALOG.flatMap((entry) => {
  const item = INVENTORY_ITEMS.find((candidate) => candidate.id === entry.itemId);
  return item ? [{ ...entry, item }] : [];
});

const NAME_OPTIONS = BUNDLES.map((bundle) => ({ value: bundle.name, label: bundle.name }));
const DESCRIPTION_OPTIONS = [
  { value: NEW_BUNDLE_DRAFT.description, label: NEW_BUNDLE_DRAFT.description },
  ...BUNDLES.slice(1).map((bundle) => ({ value: bundle.contents, label: bundle.contents })),
];
const STATUS_OPTIONS = [
  { value: 'Ready', label: 'Ready' },
  { value: 'Low Stock', label: 'Low Stock' },
];

/**
 * Add bundle on mobile (Figma Mobile · Add bundle 1733:18860): template, batch size and status,
 * then the item catalog with a checkbox and quantity per item, and the bundle contents summary.
 * Checking items and changing quantities works on the screen; like desktop, nothing is saved.
 */
export function MobileAddBundle({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState<string>(NEW_BUNDLE_DRAFT.name);
  const [description, setDescription] = useState<string>(NEW_BUNDLE_DRAFT.description);
  const [quantity, setQuantity] = useState<number>(NEW_BUNDLE_DRAFT.quantity);
  const [status, setStatus] = useState<string>(NEW_BUNDLE_DRAFT.status);
  const [picks, setPicks] = useState(() => new Map(CATALOG.map((entry) => [entry.itemId, { checked: entry.checked, perBundle: entry.perBundle }])));
  const update = (id: string, change: Partial<{ checked: boolean; perBundle: number }>) =>
    setPicks((current) => new Map(current).set(id, { ...current.get(id)!, ...change }));
  const contents = CATALOG.filter((entry) => picks.get(entry.itemId)?.checked);
  const handleSubmit = () => {
    // TODO(unconnected): no backend; Add bundle only closes the screen, like desktop.
    onClose();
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
      footer={<MobileFormButtons submitLabel="Add bundle" onCancel={onClose} onSubmit={handleSubmit} />}
    >
      <header className="flex flex-col gap-1 pr-14">
        <p className="text-inv-2xs font-bold tracking-[1.05px] text-mobile-tab-text">BUNDLE RECORDS</p>
        <h2 id={TITLE_ID} className="text-inv-title font-bold tracking-[-0.7px] text-inv-ink">
          Add bundle
        </h2>
      </header>

      <div className="flex flex-col gap-4 rounded-[14px] border border-mobile-tab-border bg-white p-3.5">
        <MobileSelectField label="Bundle name" value={name} options={NAME_OPTIONS} onChange={setName} />
        <MobileSelectField label="Description" value={description} options={DESCRIPTION_OPTIONS} onChange={setDescription} />
        <div className="grid grid-cols-2 gap-2.5">
          <div className="flex flex-col gap-2">
            <span className="text-inv-sm font-semibold text-inv-ink">Bundle quantity</span>
            <MobileStepper label="Bundle quantity" value={quantity} min={1} onChange={setQuantity} />
          </div>
          <MobileSelectField label="Status" value={status} options={STATUS_OPTIONS} onChange={setStatus} />
        </div>
        <p className="text-inv-xs text-mobile-tab-text">Choose a bundle template; use − / + to set the batch size.</p>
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
          {CATALOG.map(({ itemId, item }) => {
            const pick = picks.get(itemId)!;
            const unavailable = item.status === 'no-stock';
            const category = ITEM_CATEGORY_CHIPS.find((chip) => chip.key === item.category)?.label ?? item.category;
            return (
              <li key={itemId} className="flex flex-col gap-2 rounded-[14px] border border-mobile-tab-border bg-white p-3">
                <div className="flex gap-3">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={pick.checked}
                    aria-label={item.name}
                    disabled={unavailable}
                    onClick={() => update(itemId, { checked: !pick.checked })}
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
                {unavailable ? (
                  <p className="text-inv-xs text-mobile-tab-text">Unavailable until restocked</p>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-inv-xs text-mobile-tab-text">Qty per bundle</span>
                    <div className="w-36">
                      <MobileStepper
                        label={`${item.name} per bundle`}
                        value={pick.perBundle}
                        unit={item.unit}
                        min={1}
                        onChange={(perBundle) => update(itemId, { perBundle })}
                      />
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <p className="text-inv-2xs text-mobile-tab-text">Batch size × item quantity must fit available stock.</p>
      </section>

      <section aria-labelledby="contents-title" className="flex flex-col gap-2 rounded-[14px] border border-mobile-tab-border bg-white p-3.5">
        <h3 id="contents-title" className="text-inv-heading font-bold text-inv-ink">
          Bundle contents
        </h3>
        <p className="text-inv-xs text-mobile-tab-text">Checked items are included. Quantities are per bundle.</p>
        {contents.length > 0 ? (
          <ul className="flex flex-col gap-1.5">
            {contents.map(({ itemId, item }) => (
              <li key={itemId} className="flex items-center justify-between rounded-lg bg-mobile-tab-active/50 px-3 py-2 text-inv-sm">
                <span className="font-semibold text-inv-ink">{item.name}</span>
                <span className="text-inv-ink">
                  {picks.get(itemId)!.perBundle} {item.unit} / bundle
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-inv-sm text-mobile-tab-text">No items checked yet.</p>
        )}
      </section>
    </MobileFormScreen>
  );
}
