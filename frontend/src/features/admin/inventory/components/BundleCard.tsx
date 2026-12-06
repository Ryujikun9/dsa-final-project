import { useState } from 'react';
import type { BundleStatus, ItemStatus, ReliefBundle } from '../../../../data/admin/inventory';
import { QuantityStepper } from './QuantityStepper';
import { StockStatusBadge } from './StockStatusBadge';

const BADGE: Record<BundleStatus, { status: ItemStatus; label?: string }> = {
  ready: { status: 'in-stock', label: 'Ready' },
  'low-stock': { status: 'low-stock' },
};

interface BundleCardProps {
  bundle: ReliefBundle & { bottleneckItemName?: string | null };
  onAssemble?: (count: number) => void;
  onView?: () => void;
  assembling?: boolean;
}

/** One relief bundle on the Bundles tab: name, count, contents, bottleneck, batch assemble and view. */
export function BundleCard({
  bundle,
  onAssemble,
  onView,
  assembling,
}: BundleCardProps) {
  const badge = BADGE[bundle.status];
  const [assembleCount, setAssembleCount] = useState(1);
  const clampedCount = Math.min(Math.max(1, assembleCount), Math.max(1, bundle.count));

  return (
    <article className="flex min-h-30 items-center justify-between gap-4 rounded-info border-[0.5px] border-black/22 bg-white py-4 pr-7 pl-10.5 shadow-control">
      <div className="flex flex-col gap-1 text-navy">
        <p className="text-caption leading-tight text-navy/80">{bundle.name}</p>
        <p className="text-2xl leading-tight font-bold">{bundle.count} bundles</p>
        <p className="text-caption leading-tight text-navy/80">{bundle.contents}</p>
        {bundle.bottleneckItemName && (
          <p className="text-xs font-medium text-attention-ink">Limiting item: {bundle.bottleneckItemName}</p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2.5">
        {onAssemble && bundle.count > 0 && (
          <>
            <QuantityStepper
              value={clampedCount}
              size="compact"
              min={1}
              onChange={(next) => setAssembleCount(Math.min(next, bundle.count))}
            />
            <button
              type="button"
              disabled={assembling}
              onClick={() => onAssemble(clampedCount)}
              className="h-8.75 cursor-pointer rounded-info border border-navy px-3.5 text-label font-bold text-navy hover:bg-navy hover:text-white disabled:opacity-50"
            >
              {assembling ? 'Assembling...' : `Assemble ${clampedCount}`}
            </button>
          </>
        )}
        {onView && (
          <button
            type="button"
            onClick={onView}
            className="h-8.75 cursor-pointer rounded-info border border-catalog-border px-3 text-label font-bold text-navy hover:bg-field-fill"
          >
            View
          </button>
        )}
        <StockStatusBadge status={badge.status} label={badge.label} />
      </div>
    </article>
  );
}
