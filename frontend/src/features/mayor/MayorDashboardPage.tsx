import { useState } from 'react';
import kpiBundles from '../../assets/mayor/kpi-bundles.svg';
import kpiDeployed from '../../assets/mayor/kpi-deployed.svg';
import kpiLow from '../../assets/mayor/kpi-low.svg';
import kpiTotal from '../../assets/mayor/kpi-total.svg';
import { PageHeader } from '../../components/PageHeader';
import { EVACUATION_CENTERS, type Dispatch, type EvacuationCenterRelief, type Shortfall } from '../../data/mayor/dashboard';
import { describeApiError } from '../../services/api';
import { adjustInventoryStock, dispatchReliefGoods } from '../../services/inventoryApi';
import { DispatchSuppliesModal, type DispatchForm } from './components/DispatchSuppliesModal';
import { DispatchTrackingCard } from './components/DispatchTrackingCard';
import {
  ConfirmRecallModal,
  DispatchCreatedModal,
  DispatchTrackingModal,
  EvacuationCenterModal,
  ItemDetailsModal,
  RequestRestockModal,
  RestockRequestedModal,
  type RestockRequest,
} from './components/MayorPopups';
import { ReadyBundlesCard } from './components/ReadyBundlesCard';
import { ReliefReceivedCard } from './components/ReliefReceivedCard';
import { ShortfallsCard } from './components/ShortfallsCard';
import { StockActivityCard } from './components/StockActivityCard';
import { useMayorDashboard } from './useMayorDashboard';
import { formatNumber } from './format';

/** Which pop-up is open. Buttons inside a pop-up swap it for the next one, as in the Figma prototype. */
type Popup =
  | { kind: 'dispatch'; row?: Shortfall; center?: EvacuationCenterRelief }
  | { kind: 'dispatch-created'; code: string }
  | { kind: 'restock' }
  | { kind: 'restock-sent'; request: RestockRequest }
  | { kind: 'item'; row: Shortfall }
  | { kind: 'tracking'; code: string }
  | { kind: 'recall'; code: string }
  | { kind: 'center'; center: EvacuationCenterRelief };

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

function nextDispatchCode(dispatches: readonly Dispatch[]): string {
  const highest = dispatches.reduce((max, d) => Math.max(max, Number.parseInt(d.code.replace(/\D/g, ''), 10) || 0), 0);
  return `DSP-${String(highest + 1).padStart(4, '0')}`;
}

function clockTime(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

/**
 * Mayor's Command Center (Figma 282:2832): inventory shortfalls, dispatch tracking, relief received,
 * stock distribution, live activity and ready bundles, with the eight pop-ups of 297:3582.
 */
export function MayorDashboardPage() {
  const data = useMayorDashboard();
  const { dispatches, setDispatches } = data;
  const centers = EVACUATION_CENTERS;
  const [popup, setPopup] = useState<Popup | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [restockCount, setRestockCount] = useState(211);

  const open = (next: Popup | null) => {
    setActionError(null);
    setPopup(next);
  };
  const close = () => open(null);
  const findDispatch = (code: string) => dispatches.find((d) => d.code === code);
  const centerOf = (dispatch: Dispatch) => centers.find((c) => c.id === dispatch.centerId);

  const lacking = data.shortfalls.filter((row) => row.level !== 'in-stock');
  const activeDispatches = dispatches.filter((d) => d.stage !== 'delivered');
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

  async function confirmDispatch(form: DispatchForm) {
    const code = nextDispatchCode(dispatches);
    const sendNow = Math.min(form.quantity, form.row.onHand);
    setBusy(true);
    setActionError(null);
    try {
      // Live items: take what is on hand out of stock now. The rest is a backorder (no backend for it yet).
      if (form.row.id !== null && sendNow > 0) {
        await dispatchReliefGoods({
          itemId: form.row.id,
          quantity: sendNow,
          destinationCenter: `${form.center.barangay} (${form.center.site})`,
          remarks: [code, form.team, form.priority, form.notes].filter(Boolean).join(' · '),
        });
      }
      const now = new Date();
      const eta = new Date(now.getTime() + 90 * 60_000);
      setDispatches((prev) => [
        {
          code,
          createdAt: now,
          item: form.row.name,
          quantity: form.quantity,
          unit: form.row.unit,
          itemId: form.row.id,
          centerId: form.center.id,
          team: form.team,
          priority: form.priority,
          stage: 'packed',
          eta: clockTime(eta),
          stageTimes: { packed: clockTime(now) },
          notes: form.notes || undefined,
          // Only the part that left the warehouse goes back to stock on a recall.
          sentFromStock: form.row.id !== null ? sendNow : 0,
        },
        ...prev,
      ]);
      data.reload();
      open({ kind: 'dispatch-created', code });
    } catch (err) {
      setActionError(describeApiError(err));
    } finally {
      setBusy(false);
    }
  }

  async function recall(dispatch: Dispatch) {
    const returned = dispatch.sentFromStock ?? 0;
    setBusy(true);
    setActionError(null);
    try {
      if (dispatch.itemId !== null && returned > 0) {
        await adjustInventoryStock(dispatch.itemId, { adjustmentQuantity: returned, remarks: `Recalled ${dispatch.code}` });
      }
      setDispatches((prev) => prev.filter((d) => d.code !== dispatch.code));
      data.reload();
      close();
    } catch (err) {
      setActionError(describeApiError(err));
    } finally {
      setBusy(false);
    }
  }

  function markDelivered(dispatch: Dispatch) {
    const time = clockTime(new Date());
    setDispatches((prev) =>
      prev.map((d) =>
        d.code === dispatch.code
          ? {
              ...d,
              stage: 'delivered',
              stageTimes: { loaded: time, 'in-transit': time, ...d.stageTimes, delivered: time },
            }
          : d,
      ),
    );
    close();
  }

  function sendRestock(request: Omit<RestockRequest, 'code'>) {
    const code = `REQ-${new Date().getFullYear()}-${String(restockCount).padStart(4, '0')}`;
    setRestockCount((n) => n + 1);
    open({ kind: 'restock-sent', request: { ...request, code } });
  }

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

        <ShortfallsCard
          rows={data.shortfalls}
          totalEvacuees={evacuees}
          onRequestRestock={() => open({ kind: 'restock' })}
          onDispatch={(row) => open({ kind: 'dispatch', row })}
          onDetails={(row) => open({ kind: 'item', row })}
        />

        <div className="grid grid-cols-[846fr_470fr] items-start gap-section">
          <DispatchTrackingCard
            dispatches={dispatches}
            centers={centers}
            onNewDispatch={() => open({ kind: 'dispatch' })}
            onOpen={(dispatch) => open({ kind: 'tracking', code: dispatch.code })}
          />
          <ReliefReceivedCard centers={centers} onOpenCenter={(center) => open({ kind: 'center', center })} />
        </div>

        <div className="grid grid-cols-[846fr_470fr] items-start gap-section">
          <StockActivityCard shares={data.shares} alert={alert} activity={data.activity} />
          <ReadyBundlesCard total={data.readyBundles} bundles={data.bundles} />
        </div>
      </div>

      {popup?.kind === 'dispatch' && data.shortfalls.length > 0 && (
        <DispatchSuppliesModal
          rows={data.shortfalls}
          centers={centers}
          initialRow={popup.row}
          initialCenter={popup.center}
          busy={busy}
          error={actionError}
          onClose={close}
          onConfirm={(form) => void confirmDispatch(form)}
        />
      )}
      {popup?.kind === 'dispatch-created' &&
        (() => {
          const dispatch = findDispatch(popup.code);
          return dispatch ? (
            <DispatchCreatedModal
              dispatch={dispatch}
              center={centerOf(dispatch)}
              onClose={close}
              onTrack={() => open({ kind: 'tracking', code: dispatch.code })}
            />
          ) : null;
        })()}
      {popup?.kind === 'restock' && <RequestRestockModal rows={data.shortfalls} onClose={close} onSend={sendRestock} />}
      {popup?.kind === 'restock-sent' && <RestockRequestedModal request={popup.request} onClose={close} />}
      {popup?.kind === 'item' && (
        <ItemDetailsModal
          row={popup.row}
          logs={data.logsFor(popup.row)}
          inTransit={activeDispatches.filter((d) => d.item === popup.row.name).reduce((sum, d) => sum + d.quantity, 0)}
          onClose={close}
          onDispatch={() => open({ kind: 'dispatch', row: popup.row })}
        />
      )}
      {popup?.kind === 'tracking' &&
        (() => {
          const dispatch = findDispatch(popup.code);
          return dispatch ? (
            <DispatchTrackingModal
              key={dispatch.code}
              dispatch={dispatch}
              center={centerOf(dispatch)}
              onClose={close}
              onRecall={() => open({ kind: 'recall', code: dispatch.code })}
              onDelivered={() => markDelivered(dispatch)}
            />
          ) : null;
        })()}
      {popup?.kind === 'recall' &&
        (() => {
          const dispatch = findDispatch(popup.code);
          return dispatch ? (
            <ConfirmRecallModal
              dispatch={dispatch}
              center={centerOf(dispatch)}
              busy={busy}
              error={actionError}
              onClose={close}
              onKeep={() => open({ kind: 'tracking', code: dispatch.code })}
              onRecall={() => void recall(dispatch)}
            />
          ) : null;
        })()}
      {popup?.kind === 'center' && (
        <EvacuationCenterModal
          center={popup.center}
          inTransit={activeDispatches.filter((d) => d.centerId === popup.center.id)}
          onClose={close}
          onSend={() => open({ kind: 'dispatch', center: popup.center })}
        />
      )}
    </div>
  );
}
