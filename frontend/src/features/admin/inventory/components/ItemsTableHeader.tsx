import { ITEMS_GRID } from './itemsGrid';

const HEADING = 'text-label font-bold text-legend-ink/75';

/** Column headings above the item rows. */
export function ItemsTableHeader() {
  return (
    <div className={`${ITEMS_GRID} h-8.25`}>
      <span className={`${HEADING} pt-2`}>ITEM</span>
      <span className={`${HEADING} pl-15.5`}>CATEGORY</span>
      <span className={`${HEADING} pl-4.5`}>STOCK</span>
      <span className={`${HEADING} pl-4`}>STATUS</span>
      <span className={`${HEADING} pl-2.25`}>EXPIRATION</span>
      <span aria-hidden />
    </div>
  );
}
