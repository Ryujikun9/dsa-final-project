import type { Dispatch, EvacuationCenterRelief } from '../../../data/mayor/dashboard';
import { formatNumber, servedFill } from '../format';
import { MayorModal } from './MayorModal';
import { Note, PillButton, ProgressBar, StatTile, StatusPill } from './ui';

/* ------------------------------------------------------------------ Evacuation center (297:3471) */

export function EvacuationCenterModal({
  center,
  inTransit,
  onClose,
}: {
  center: EvacuationCenterRelief;
  inTransit: readonly Dispatch[];
  onClose: () => void;
}) {
  const percent = center.registered > 0 ? Math.round((center.served / center.registered) * 100) : 0;
  const waiting = center.registered - center.served;
  return (
    <MayorModal
      title={center.barangay}
      subtitle={`${center.site} · ${formatNumber(center.registered)} registered evacuees`}
      width="wide"
      onClose={onClose}
      footer={<PillButton onClick={onClose}>Close</PillButton>}
    >
      <p className="flex items-baseline gap-2">
        <span className="font-heading text-[44px] leading-none font-bold text-navy tabular-nums">{formatNumber(center.served)}</span>
        <span className="font-heading text-body font-semibold text-muted">
          of {formatNumber(center.registered)} received relief goods ({percent}%)
        </span>
      </p>
      <ProgressBar percent={percent} fill={servedFill(center.served, center.registered)} height="h-3" label="Evacuees served" />
      <div className="flex gap-2.5">
        <StatTile label="Families" value={formatNumber(center.families)} />
        <StatTile label="Seniors" value={formatNumber(center.seniors)} />
        <StatTile label="PWD" value={formatNumber(center.pwd)} />
        <StatTile label="Pregnant" value={formatNumber(center.pregnant)} />
      </div>
      <h3 className="font-heading text-body font-bold text-mayor-title">Supplies received</h3>
      {center.received.length === 0 && inTransit.length === 0 ? (
        <p className="type-body text-muted">No supplies have been sent here yet.</p>
      ) : (
        <ul className="flex flex-col gap-5">
          {center.received.map((supply) => (
            <li key={`${supply.item}-${supply.amount}`} className="flex items-center gap-2.5 rounded-card bg-mayor-tile px-3.5 py-2.5">
              <span className="flex min-w-0 flex-1 flex-col gap-0.5 font-heading">
                <span className="truncate text-subtitle font-bold text-navy">{supply.item}</span>
                <span className="text-caption font-medium text-muted">{supply.amount}</span>
              </span>
              <StatusPill tone="delivered" />
            </li>
          ))}
          {inTransit.map((dispatch) => (
            <li key={dispatch.code} className="flex items-center gap-2.5 rounded-card bg-mayor-tile px-3.5 py-2.5">
              <span className="flex min-w-0 flex-1 flex-col gap-0.5 font-heading">
                <span className="truncate text-subtitle font-bold text-navy">{dispatch.item}</span>
                <span className="text-caption font-medium text-muted">
                  {formatNumber(dispatch.quantity)} {dispatch.unit}
                </span>
              </span>
              <StatusPill tone={dispatch.stage} />
            </li>
          ))}
        </ul>
      )}
      {waiting > 0 && (
        <Note>
          {formatNumber(waiting)} evacuees have not received relief yet. Next distribution: {center.nextDistribution}.
        </Note>
      )}
    </MayorModal>
  );
}
