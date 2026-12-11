import { ITEMS_GRID } from './itemsGrid';

const HEADING = 'type-section-header text-legend-ink/75';

/** Column headings above the item rows. */
export function ItemsTableHeader() {
  return (
    <div className={`${ITEMS_GRID} h-8.25`}>
      <span className={`${HEADING}`}>ITEM</span>
      <span className={`${HEADING}`}>CATEGORY</span>
      <span className={`${HEADING}`}>STOCK</span>
      <span className={`${HEADING}`}>STATUS</span>
      <span className={`${HEADING}`}>EXPIRATION</span>
      <span aria-hidden />
    </div>
  );
}
