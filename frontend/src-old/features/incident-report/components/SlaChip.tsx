import { SLA_LABEL } from '../../../data/incidentReport';

/** Dark "SLA: < 15 mins dispatch" pill beside the priority label. Static for now. */
export function SlaChip() {
  return (
    <span className="flex h-6.75 w-52.5 items-center justify-center gap-2 rounded-pill bg-ink-soft text-sm font-extrabold text-white">
      <span className="size-3 rounded-full bg-success" />
      {SLA_LABEL}
    </span>
  );
}
