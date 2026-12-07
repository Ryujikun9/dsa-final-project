import type { BundleStatus, ItemStatus, ReliefBundle } from '../../../../data/admin/inventory';
import { StockStatusBadge } from './StockStatusBadge';

const BADGE: Record<BundleStatus, { status: ItemStatus; label?: string }> = {
  ready: { status: 'in-stock', label: 'Ready' },
  'low-stock': { status: 'no-stock', label: 'None ready' },
};

interface BundleCardProps {
  bundle: ReliefBundle;
  onView?: () => void;
}

/** One available relief bundle on the Bundles tab: name, assembled count, contents and View. */
export function BundleCard({ bundle, onView }: BundleCardProps) {
  const badge = BADGE[bundle.status];

  return (
    <article className="flex min-h-30 items-center justify-between gap-4 rounded-info border-[0.5px] border-black/22 bg-white py-4 pr-7 pl-10.5 shadow-control">
      <div className="flex flex-col gap-1 text-navy">
        <p className="text-caption leading-tight text-navy/80">{bundle.name}</p>
        <p className="text-2xl leading-tight font-bold">
          {bundle.count} {bundle.count === 1 ? 'bundle' : 'bundles'}
        </p>
        <p className="text-caption leading-tight text-navy/80">{bundle.contents}</p>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2.5">
        <StockStatusBadge status={badge.status} label={badge.label} />
        {onView && (
          <button
            type="button"
            onClick={onView}
            className="h-8.75 cursor-pointer rounded-info border border-catalog-border px-3 text-label font-bold text-navy hover:bg-field-fill"
          >
            View
          </button>
        )}
      </div>
    </article>
  );
}
