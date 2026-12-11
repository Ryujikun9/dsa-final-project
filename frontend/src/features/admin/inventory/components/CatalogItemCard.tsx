import { ITEM_CATEGORY_CHIPS, ITEM_STATUS_LABEL, type InventoryItem } from '../../../../data/admin/inventory';
import { QuantityStepper } from './QuantityStepper';

interface CatalogItemCardProps {
  item: InventoryItem;
  perBundle: number;
  maxPerBundle?: number;
  checked: boolean;
  onToggle?: () => void;
  onChangeQty?: (next: number) => void;
}

/** One item in the Add bundle "Item catalog": checkbox, item details and per-bundle quantity. */
export function CatalogItemCard({ item, perBundle, maxPerBundle, checked, onToggle, onChangeQty }: CatalogItemCardProps) {
  const unavailable = item.status === 'no-stock' || item.status === 'expired';
  const category = ITEM_CATEGORY_CHIPS.find((chip) => chip.key === item.category)?.label ?? item.category;

  return (
    <article className="relative flex h-30.25 rounded-field border border-catalog-border bg-field-fill pt-2.5 pr-4 pl-14">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-label={item.name}
        disabled={unavailable && !checked}
        onClick={onToggle}
        className={`absolute top-3 left-3 flex size-8 cursor-pointer items-center justify-center rounded-control border-[1.5px] bg-white text-page-title leading-none font-bold text-navy disabled:cursor-not-allowed ${checked || !unavailable ? 'border-navy' : 'border-catalog-border'}`}
      >
        {checked && '✓'}
      </button>
      <div className="flex flex-1 flex-col">
        <p className={`text-body leading-tight font-bold ${unavailable ? 'text-catalog-ink' : 'text-navy'}`}>{item.name}</p>
        <p className="mt-1 text-caption leading-tight whitespace-pre text-catalog-ink">
          {item.sku}  ·  {category}
        </p>
        <p className="mt-1 text-caption leading-tight text-catalog-ink">
          {item.quantity} {item.unit} · {ITEM_STATUS_LABEL[item.status]}
        </p>
        {unavailable && !checked ? (
          <p className="mt-4 text-caption text-catalog-ink">
            {item.status === 'expired' ? 'Expired · cannot be bundled' : 'Unavailable until restocked'}
          </p>
        ) : (
          <div className="mt-1.5 flex items-center justify-between">
            <span className="text-caption text-catalog-ink">
              {unavailable ? 'Out of stock · uncheck to remove' : 'Qty per bundle'}
            </span>
            <QuantityStepper
              value={perBundle}
              unit={item.unit}
              size="compact"
              min={1}
              max={maxPerBundle}
              onChange={onChangeQty}
            />
          </div>
        )}
      </div>
    </article>
  );
}
