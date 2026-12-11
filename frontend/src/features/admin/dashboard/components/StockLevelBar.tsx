import type { StockCategory, StockCategoryKey } from '../../../../data/admin/dashboard';

const STOCK_COLOR: Record<StockCategoryKey, string> = {
  food: 'bg-stock-food',
  medical: 'bg-stock-medical',
  rescue: 'bg-stock-rescue',
  other: 'bg-stock-other',
};

interface StockLevelBarProps {
  categories: readonly StockCategory[];
}

/**
 * Stacked bar of stock per category with its legend underneath.
 * Each legend entry sits under the start of its segment, as in the design.
 */
export function StockLevelBar({ categories }: StockLevelBarProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-5.25 gap-0.5 overflow-hidden rounded-full" role="img" aria-label="Stock levels by category">
        {categories.map((category) => (
          <span key={category.key} className={STOCK_COLOR[category.key]} style={{ flexGrow: category.share }} />
        ))}
      </div>
      <ul className="flex gap-0.5">
        {categories.map((category) => (
          <li
            key={category.key}
            className="flex min-w-0 items-center gap-1.5 pl-1.5 text-body font-medium whitespace-nowrap text-legend-ink"
            style={{ flexGrow: category.share, flexBasis: 0 }}
          >
            <span className={`size-2.75 shrink-0 ${STOCK_COLOR[category.key]}`} />
            {category.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
