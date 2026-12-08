import { SLA_LABEL } from '../../../../data/incidentReport';

/** Dark "SLA: < 15 mins dispatch" pill beside the priority label. */
export function MobileSlaChip() {
  return (
    <span className="flex h-mobile-sla-h w-mobile-sla shrink-0 items-center justify-center gap-1 rounded-pill bg-ink-soft text-mobile-sla font-extrabold text-white">
      <span className="size-mobile-sla-dot rounded-full bg-success" />
      {SLA_LABEL}
    </span>
  );
}
