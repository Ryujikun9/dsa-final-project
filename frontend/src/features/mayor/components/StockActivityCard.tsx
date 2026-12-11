import activityIn from '../../../assets/mayor/activity-in.svg';
import activityOut from '../../../assets/mayor/activity-out.svg';
import type { DistributionShare } from '../../../data/admin/inventory';
import type { ActivityEntry } from '../../../data/mayor/dashboard';
import { SectionCard } from './ui';

const SEGMENT: Record<DistributionShare['key'], string> = {
  food: 'bg-stock-food',
  beverages: 'bg-stock-food',
  medicine: 'bg-stock-medicine',
  equipment: 'bg-stock-rescue',
  other: 'bg-stock-other',
};

const FLOW = {
  out: { tile: 'bg-mayor-out', ink: 'text-mayor-out-ink', icon: activityOut },
  in: { tile: 'bg-mayor-in-flow', ink: 'text-mayor-in-flow-ink', icon: activityIn },
} as const;

interface StockActivityCardProps {
  shares: readonly DistributionShare[];
  alert: { title: string; detail: string } | null;
  activity: readonly ActivityEntry[];
}

/** "Stock distribution" and "Live activity" (Figma 285:3155). */
export function StockActivityCard({ shares, alert, activity }: StockActivityCardProps) {
  const shown = shares.filter((s) => s.share > 0);
  return (
    <SectionCard label="Stock distribution and live activity">
      <h2 className="font-heading text-card-title font-bold text-mayor-title uppercase">Stock distribution</h2>
      <p className="font-heading text-subtitle font-medium text-mayor-subtitle">Stock levels by category</p>
      <div className="flex h-5.25 gap-1 overflow-hidden rounded-[25px]" role="img" aria-label="Stock levels by category">
        {shown.length === 0 ? (
          <span className="flex-1 bg-mayor-track" />
        ) : (
          shown.map((share) => <span key={share.key} className={SEGMENT[share.key]} style={{ flexGrow: share.share }} />)
        )}
      </div>
      <ul className="flex flex-wrap gap-5">
        {shares.map((share) => (
          <li key={share.key} className="flex items-center gap-1.5 font-heading text-label font-medium whitespace-pre text-mayor-ink">
            <span className={`size-2.75 ${SEGMENT[share.key]}`} />
            {`${share.label}  ${share.percent ?? 0}%`}
          </li>
        ))}
      </ul>

      <h2 className="font-heading text-card-title font-bold text-mayor-title uppercase">Live activity</h2>
      {alert && (
        <div role="status" className="flex items-center gap-3.5 rounded-card bg-mayor-alert px-3.5 py-3 shadow-raised">
          <span className="flex size-11.75 shrink-0 items-center justify-center rounded-[6px] bg-mayor-alert-icon font-heading text-[26px] font-bold text-mayor-alert-ink">
            !
          </span>
          <span className="flex min-w-0 flex-col gap-0.5 font-heading font-semibold">
            <span className="text-card-title text-mayor-alert-ink">{alert.title}</span>
            <span className="text-subtitle text-mayor-alert-detail">{alert.detail}</span>
          </span>
        </div>
      )}
      {activity.length === 0 ? (
        <p className="type-body text-muted">No stock movement recorded yet.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {activity.map((entry) => {
            const flow = FLOW[entry.direction];
            return (
              <li key={entry.id} className="flex items-center gap-3.5 rounded-request border border-surface bg-white px-4 py-3 shadow-raised">
                <span className={`flex size-12.5 shrink-0 items-center justify-center rounded-[6px] ${flow.tile}`}>
                  <img src={flow.icon} alt="" width={30} height={27} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 font-heading">
                  <span className="text-caption font-medium text-mayor-ink">{entry.time}</span>
                  <span className="truncate text-[17px] leading-snug font-semibold text-mayor-ink">{entry.item}</span>
                  <span className="truncate text-label font-medium text-muted">{entry.detail}</span>
                </span>
                <span className={`shrink-0 rounded-aid px-4 py-2 font-heading text-[17px] font-bold ${flow.tile} ${flow.ink}`}>{entry.change}</span>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
