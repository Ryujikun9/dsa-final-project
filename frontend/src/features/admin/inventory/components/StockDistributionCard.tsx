import type { StockCategoryKey } from '../../../../data/admin/dashboard';
import type { StockShare } from '../../../../data/admin/inventory';

const COLOR: Record<StockCategoryKey, string> = {
  food: 'bg-stock-food',
  medical: 'bg-stock-medical',
  rescue: 'bg-stock-rescue',
  other: 'bg-stock-other',
};

interface StockDistributionCardProps {
  categories: readonly StockShare[];
}

/** Slim stock-by-category bar; each legend entry shows its label and percentage under its segment. */
export function StockDistributionCard({ categories }: StockDistributionCardProps) {
  const handleMenu = () => {
    // TODO(unconnected): the "..." menu has no prototype action.
  };

  return (
    <section className="rounded-info border-[0.5px] border-black/20 bg-white pt-4.5 pr-4 pb-3 pl-7.75 shadow-control">
      <header className="flex items-start justify-between pr-7">
        <div>
          <h2 className="text-lg leading-none font-extrabold text-legend-ink/65">STOCK DISTRIBUTION</h2>
          <p className="pl-4.5 text-label leading-tight font-semibold text-legend-ink/80">Stock levels by category</p>
        </div>
        <button type="button" onClick={handleMenu} aria-label="Stock distribution options" className="cursor-pointer px-1 text-lg leading-none font-bold text-legend-ink/65">
          ⋯
        </button>
      </header>

      <div className="mt-2 flex h-4.75 gap-1 overflow-hidden rounded-full" role="img" aria-label="Stock levels by category">
        {categories.map((category) => (
          <span key={category.key} className={COLOR[category.key]} style={{ flexGrow: category.share }} />
        ))}
      </div>
      <ul className="mt-3.5 flex gap-1">
        {categories.map((category) => (
          <li
            key={category.key}
            className="flex min-w-0 items-center gap-2 pr-2 pl-2 text-xs font-medium text-legend-ink"
            style={{ flexGrow: category.share, flexBasis: 0 }}
          >
            <span className={`size-2.75 shrink-0 ${COLOR[category.key]}`} />
            <span className="flex-1 truncate">{category.label}</span>
            <span className="tabular-nums">{category.percent}%</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
