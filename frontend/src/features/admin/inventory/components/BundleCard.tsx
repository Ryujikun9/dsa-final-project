import type { BundleStatus, ItemStatus, ReliefBundle } from '../../../../data/admin/inventory';
import { StockStatusBadge } from './StockStatusBadge';

const BADGE: Record<BundleStatus, { status: ItemStatus; label?: string }> = {
  ready: { status: 'in-stock', label: 'Ready' },
  'low-stock': { status: 'low-stock' },
};

interface BundleCardProps {
  bundle: ReliefBundle;
}

/** One relief bundle on the Bundles tab: name, count, contents and readiness pill. */
export function BundleCard({ bundle }: BundleCardProps) {
  const badge = BADGE[bundle.status];
  return (
    <article className="flex h-30 items-center justify-between rounded-info border-[0.5px] border-black/22 bg-white pr-7 pl-10.5 shadow-control">
      <div className="flex flex-col gap-1 text-navy">
        <p className="text-caption leading-tight text-navy/80">{bundle.name}</p>
        <p className="text-2xl leading-tight font-bold">{bundle.count} bundles</p>
        <p className="text-caption leading-tight text-navy/80">{bundle.contents}</p>
      </div>
      <StockStatusBadge status={badge.status} label={badge.label} />
    </article>
  );
}
