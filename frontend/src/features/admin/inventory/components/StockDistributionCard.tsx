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

  const nonZero = categories.filter((category) => (category.percent ?? 0) > 0);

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

      <div className="mt-2 flex h-4.75 gap-1 overflow-hidden rounded-full bg-field-fill" role="img" aria-label="Stock levels by category">
        {nonZero.map((category) => (
          <span key={category.key} className={COLOR[category.key]} style={{ flexGrow: category.share }} />
        ))}
      </div>
      <ul className="mt-3.5 grid grid-cols-4 gap-3">
        {categories.map((category) => (
          <li
            key={category.key}
            className="flex min-w-0 items-center gap-2 px-1 text-xs font-medium text-legend-ink"
          >
            <span className={`size-2.75 shrink-0 ${COLOR[category.key]}`} />
            <span className="truncate">{category.label}</span>
            <span className="shrink-0 tabular-nums">{category.percent ?? 0}%</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
