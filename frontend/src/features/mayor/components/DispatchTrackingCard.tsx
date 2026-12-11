import truckIcon from '../../../assets/mayor/truck.svg';
import { STAGES, type Dispatch, type EvacuationCenterRelief } from '../../../data/mayor/dashboard';
import { activityTime } from '../useMayorDashboard';
import { PillButton, SectionCard, SectionHeader, StatusPill } from './ui';

interface DispatchCardProps {
  dispatch: Dispatch;
  center: EvacuationCenterRelief | undefined;
  onOpen: () => void;
}

/** Dispatch Card (Figma 283:2886): truck tile, details, the four-stage stepper and a status pill. */
function DispatchCard({ dispatch, center, onOpen }: DispatchCardProps) {
  const reached = STAGES.findIndex((stage) => stage.key === dispatch.stage);
  const delivered = dispatch.stage === 'delivered';
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full cursor-pointer items-center gap-4 rounded-panel border border-mayor-field-border bg-white px-5 py-4.5 text-left transition-shadow hover:shadow-raised focus-visible:outline-2 focus-visible:outline-primary"
    >
      <span className="flex h-14 shrink-0 items-center justify-center rounded-nav bg-mayor-close px-3">
        <img src={truckIcon} alt="" width={32} height={32} />
      </span>
      <span className="flex w-57.5 shrink-0 flex-col gap-0.75">
        <span className="font-heading text-caption font-semibold text-muted">
          {dispatch.code} · {activityTime(dispatch.createdAt)}
        </span>
        <span className="font-heading text-card-title font-bold text-navy">
          {dispatch.item} × {dispatch.quantity.toLocaleString('en-US')}
        </span>
        <span className="font-heading text-subtitle font-medium text-ink">
          → {center ? `${center.barangay} · ${center.site}` : 'Evacuation center'}
        </span>
        <span className="font-heading text-label font-normal text-muted">
          {dispatch.team} · {delivered ? `Arrived ${dispatch.stageTimes.delivered ?? dispatch.eta}` : `ETA ${dispatch.eta}`}
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5" aria-label={`Stage: ${STAGES[reached]?.label}`}>
        <span className="flex gap-1">
          {STAGES.map((stage, index) => (
            <span key={stage.key} className={`h-1.5 flex-1 rounded-[3px] ${index <= reached ? 'bg-success' : 'bg-surface'}`} />
          ))}
        </span>
        <span className="flex gap-1 font-heading text-[11px] font-semibold">
          {STAGES.map((stage, index) => (
            <span key={stage.key} className={`flex-1 ${index <= reached ? 'text-success' : 'text-mayor-pending'}`}>
              {stage.label}
            </span>
          ))}
        </span>
      </span>
      <StatusPill tone={dispatch.stage} />
    </button>
  );
}

interface DispatchTrackingCardProps {
  dispatches: readonly Dispatch[];
  centers: readonly EvacuationCenterRelief[];
  onNewDispatch: () => void;
  onOpen: (dispatch: Dispatch) => void;
}

function isToday(date: Date): boolean {
  return date.toDateString() === new Date().toDateString();
}

/** "Dispatch & tracking" (Figma 284:3073): newest dispatch first. */
export function DispatchTrackingCard({ dispatches, centers, onNewDispatch, onOpen }: DispatchTrackingCardProps) {
  const active = dispatches.filter((d) => d.stage !== 'delivered').length;
  const deliveredToday = dispatches.filter((d) => d.stage === 'delivered' && isToday(d.createdAt)).length;
  const sorted = [...dispatches].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return (
    <SectionCard label="Dispatch and tracking" className="self-start">
      <SectionHeader
        title="Dispatch & tracking"
        subtitle={`${active} active · ${deliveredToday} delivered today`}
        action={<PillButton onClick={onNewDispatch}>+ New dispatch</PillButton>}
      />
      {sorted.length === 0 ? (
        <p className="py-4 type-body text-muted">No dispatches yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {sorted.map((dispatch) => (
            <li key={dispatch.code}>
              <DispatchCard
                dispatch={dispatch}
                center={centers.find((c) => c.id === dispatch.centerId)}
                onOpen={() => onOpen(dispatch)}
              />
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
