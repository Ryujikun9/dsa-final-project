import type { InventoryItem } from '../../../../data/admin/inventory';
import { ITEM_CATEGORY_CHIPS } from '../../../../data/admin/inventory';
import { CategoryPill } from './CategoryPill';
import { StockStatusBadge } from './StockStatusBadge';
import { ITEMS_GRID } from './itemsGrid';

const LABEL = 'text-sm leading-tight font-semibold text-black/70';

interface ItemRowProps {
  item: InventoryItem;
  /** Opens the Edit item popup for this row. */
  onEdit: () => void;
}

/** One inventory item card: name and SKU, category, stock, status, expiration and Edit Details. */
export function ItemRow({ item, onEdit }: ItemRowProps) {
  const categoryLabel = ITEM_CATEGORY_CHIPS.find((chip) => chip.key === item.category)?.label ?? item.category;

  return (
    <article className={`${ITEMS_GRID} h-30.5 rounded-card border-[0.5px] border-black/22 bg-white shadow-control`}>
      <div className="flex flex-col">
        <p className="text-reference leading-tight text-navy">{item.name}</p>
        <p className="pl-0.5 text-sm leading-tight text-navy">{item.sku}</p>
      </div>
      <div className="flex w-50 justify-center">
        <CategoryPill label={categoryLabel} />
      </div>
      <div className="flex flex-col">
        <span className={LABEL}>STOCK QUANTITY</span>
        <span className="flex items-baseline gap-1">
          <span className="text-2xl leading-none font-semibold text-black/78 tabular-nums">{item.quantity}</span>
          <span className="text-caption font-medium text-black/67">{item.unit}</span>
        </span>
      </div>
      <div>
        <StockStatusBadge status={item.status} />
      </div>
      <div className="flex flex-col">
        <span className={LABEL}>EXPIRATION DATE</span>
        <span className="text-xl leading-tight font-semibold text-black/78">{item.expiration}</span>
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="flex cursor-pointer items-center gap-1.5 justify-self-end text-sm font-bold text-primary hover:underline"
      >
        Edit Details
        <span aria-hidden className="text-2xl leading-none font-normal">
          &gt;
        </span>
      </button>
    </article>
  );
}
