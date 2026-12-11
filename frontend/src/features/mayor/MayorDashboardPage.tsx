import { useState } from 'react';
import kpiBundles from '../../assets/mayor/kpi-bundles.svg';
import kpiDeployed from '../../assets/mayor/kpi-deployed.svg';
import kpiLow from '../../assets/mayor/kpi-low.svg';
import kpiTotal from '../../assets/mayor/kpi-total.svg';
import { PageHeader } from '../../components/PageHeader';
import { EVACUATION_CENTERS, type EvacuationCenterRelief } from '../../data/mayor/dashboard';
import { EvacuationCenterModal } from './components/MayorPopups';
import { ReadyBundlesCard } from './components/ReadyBundlesCard';
import { ReliefReceivedCard } from './components/ReliefReceivedCard';
import { ShortfallsCard } from './components/ShortfallsCard';
import { StockActivityCard } from './components/StockActivityCard';
import { formatNumber } from './format';
import { useMayorDashboard } from './useMayorDashboard';

interface KpiProps {
  label: string;
  value: string;
  note: string;
  noteClass: string;
  illustration: string;
  trendUp?: boolean;
}

/** KPI card (Figma 282:2856): label, number and colored note, illustration on the right. */
function KpiCard({ label, value, note, noteClass, illustration, trendUp }: KpiProps) {
  return (
    <div className="flex items-center gap-3 rounded-info border border-surface bg-white p-section shadow-raised">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="font-heading text-card-title font-bold text-mayor-title">{label}</p>
        <p className="font-heading text-[40px] leading-tight font-semibold text-ink tabular-nums">{value}</p>
        <p className={`font-heading text-body font-bold ${noteClass}`}>
          {trendUp && <span aria-hidden>↑ </span>}
          {note}
        </p>
      </div>
      <img src={illustration} alt="" width={76} height={77} className="shrink-0" />
    </div>
  );
}

/**
 * Mayor's Command Center (Figma 282:2832): what's lacking in the inventory, relief received,
 * stock distribution, live activity and ready bundles. A read-only view: the Dispatch, Request restock
 * and Dispatch & Tracking parts of the design were taken out (Kath, 11 Dec).
 */
export function MayorDashboardPage() {
  const data = useMayorDashboard();
  const centers = EVACUATION_CENTERS;
  const [openCenter, setOpenCenter] = useState<EvacuationCenterRelief | null>(null);

  const lacking = data.shortfalls.filter((row) => row.level !== 'in-stock');
  const activeDispatches = data.dispatches.filter((d) => d.stage !== 'delivered');
  const servedTotal = centers.reduce((sum, c) => sum + c.served, 0);
  const evacuees = centers.reduce((sum, c) => sum + c.registered, 0);

  const outOfStock = lacking.filter((row) => row.level === 'no-stock');
  const lowest = lacking.find((row) => row.level === 'low-stock');
  const alert =
    lacking.length === 0
      ? null
      : {
          title: `${lacking.length} item${lacking.length === 1 ? ' is' : 's are'} running low`,
          detail: [
            outOfStock.length > 0 &&
              `${outOfStock
                .slice(0, 2)
                .map((row) => row.name)
                .join(' and ')}${outOfStock.length > 2 ? ` and ${outOfStock.length - 2} more` : ''} ${outOfStock.length === 1 ? 'is' : 'are'} out of stock.`,
            lowest && `${lowest.name} ${lowest.onHand > 0 && lowest.coverage < 1 ? 'covers less than 1%' : `covers ${lowest.coverage}%`} of need.`,
          ]
            .filter(Boolean)
            .join(' '),
        };

  const enRoute = new Set(activeDispatches.map((d) => d.centerId)).size;

  return (
    <div className="flex min-h-full flex-col bg-white">
      <PageHeader
        title="MAYOR'S COMMAND CENTER"
        subtitle="Legazpi City Disaster Risk Reduction & Management · Relief inventory, dispatch and distribution"
      />

      <div className="flex flex-col gap-section page-canvas">
        {data.error && !data.live && (
          <p role="status" className="rounded-card border border-mayor-warning/50 bg-mayor-note px-4 py-2.5 font-heading text-label font-semibold text-mayor-note-ink">
            Inventory backend offline ({data.error}). Showing the sample figures from the design until it is reachable.
          </p>
        )}

        <div className="grid grid-cols-4 gap-section">
          <KpiCard
            label="Total Items"
            value={formatNumber(data.totalItems)}
            note={data.totalNote}
            noteClass="text-mayor-trend"
            illustration={kpiTotal}
            trendUp
          />
          <KpiCard
            label="Items Lacking"
            value={formatNumber(lacking.length)}
            note={lacking.length > 0 ? 'Needs restock now' : 'All needs covered'}
            noteClass="text-mayor-warning"
            illustration={kpiLow}
          />
          <KpiCard
            label="Active Dispatches"
            value={formatNumber(activeDispatches.length)}
            note={`En route to ${enRoute} barangay${enRoute === 1 ? '' : 's'}`}
            noteClass="text-mayor-dispatch-ink"
            illustration={kpiDeployed}
          />
          <KpiCard
            label="People Served"
            value={formatNumber(servedTotal)}
            note={`${evacuees > 0 ? Math.round((servedTotal / evacuees) * 100) : 0}% of ${formatNumber(evacuees)} evacuees`}
            noteClass="text-mayor-served"
            illustration={kpiBundles}
          />
        </div>

        <ShortfallsCard rows={data.shortfalls} totalEvacuees={evacuees} />

        <ReliefReceivedCard centers={centers} onOpenCenter={setOpenCenter} />

        <div className="grid grid-cols-[846fr_470fr] items-start gap-section">
          <StockActivityCard shares={data.shares} alert={alert} activity={data.activity} />
          <ReadyBundlesCard total={data.readyBundles} bundles={data.bundles} />
        </div>
      </div>

      {openCenter && (
        <EvacuationCenterModal
          center={openCenter}
          inTransit={activeDispatches.filter((d) => d.centerId === openCenter.id)}
          onClose={() => setOpenCenter(null)}
        />
      )}
    </div>
  );
}
