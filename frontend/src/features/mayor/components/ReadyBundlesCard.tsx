import type { BundleSummary } from '../../../data/mayor/dashboard';
import { StatusPill } from './ui';
import { formatNumber } from '../format';

/** Navy "Ready bundles" card (Figma 285:3217): total ready kits and up to four bundles. */
export function ReadyBundlesCard({ total, bundles }: { total: number; bundles: readonly BundleSummary[] }) {
  return (
    <section aria-label="Ready bundles" className="flex flex-col gap-3.5 self-start rounded-card bg-navy px-7 py-6.5 shadow-raised">
      <p className="font-heading text-body font-normal text-mayor-bundle-muted">PRE - PACKED RESPONSE KITS</p>
      <h2 className="font-heading text-card-title font-bold text-white">READY BUNDLES</h2>
      <p className="font-heading text-bundle-total leading-none font-bold text-white tabular-nums">{formatNumber(total)}</p>
      <p className="font-heading text-body font-normal text-mayor-bundle-muted">bundles available for deployment</p>
      {bundles.length === 0 ? (
        <p className="type-body text-white/70">No bundles set up yet.</p>
      ) : (
        <ul className="flex flex-col gap-3.5">
          {bundles.map((bundle) => (
            <li key={bundle.id} className="flex items-center gap-2.5 rounded-panel bg-white px-4 py-3">
              <span className="flex min-w-0 flex-1 flex-col gap-0.5 font-heading">
                <span className="truncate text-caption font-normal text-navy">{bundle.name}</span>
                <span className="truncate text-card-title font-bold text-navy">{bundle.headline}</span>
                <span className="truncate text-caption font-normal text-mayor-meta">{bundle.description}</span>
              </span>
              <StatusPill tone={bundle.level} label={bundle.pill} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
