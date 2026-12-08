import { Link } from 'react-router';
import type { IncidentReportSummary } from '../../../../data/admin/dashboard';
import { adminReportPath } from '../../../../routes';
import { IncidentChip } from './IncidentChip';
import { INCIDENT_TYPE } from './incidentColors';

/** default: one-line preview. expanded: contact and full "Details From Reporter". collapsed: thin colored bar. */
export type IncidentCardMode = 'default' | 'expanded' | 'collapsed';

interface AdminIncidentCardProps {
  incident: IncidentReportSummary;
  mode: IncidentCardMode;
  onToggle: () => void;
  onHover: () => void;
}

/** One reported incident (Figma component INCIDENTS, 895:6795). Click toggles it open; hover previews it. */
export function AdminIncidentCard({ incident, mode, onToggle, onHover }: AdminIncidentCardProps) {
  const type = INCIDENT_TYPE[incident.type];

  if (mode === 'collapsed') {
    return (
      <button
        type="button"
        onClick={onToggle}
        onMouseEnter={onHover}
        aria-label={`${type.label} report from ${incident.reporter}`}
        aria-expanded={false}
        className={`block h-8.5 w-full cursor-pointer rounded-tile border border-black/4 shadow-chip-sm ${type.bg}`}
      />
    );
  }

  const expanded = mode === 'expanded';
  return (
    <div onMouseEnter={onHover} className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className={`flex w-full cursor-pointer flex-col rounded-tile border border-black/4 bg-surface pt-4.25 pr-5 pl-5 text-left text-ink shadow-chip-sm ${expanded ? 'h-74.75' : 'h-29.75'}`}
      >
        <span className={`flex w-full items-center justify-between ${expanded ? '' : 'pr-27'}`}>
          <IncidentChip type={incident.type} />
          <span className="text-sm leading-4.5">{incident.timeAgo}</span>
        </span>
        <span className="mt-1.25 flex w-full min-w-0 flex-col pl-1.75">
          <span className="text-base leading-4.5 font-bold">{incident.reporter}</span>
          <span className="text-sm leading-4.5 font-medium">{incident.location}</span>
          {expanded ? (
            <>
              <span className="text-sm leading-4.5 font-medium">{incident.contact}</span>
              <span className="mx-1.5 mt-1 h-px bg-ink/50" />
              <span className="mt-3.25 text-base leading-4.5 font-bold">Details From Reporter</span>
              <span className="mt-1.75 line-clamp-6 text-sm leading-4.5 font-medium whitespace-pre-line">{incident.details}</span>
            </>
          ) : (
            <span className="mt-1.25 truncate text-sm leading-4.5 font-medium">{incident.preview}</span>
          )}
        </span>
      </button>
      {/* Opens this report's View Report panel. Top right on a closed card, bottom right when expanded. */}
      <Link
        to={adminReportPath(incident.ticketId)}
        className={`absolute right-5 flex h-7 w-24 items-center justify-center rounded-tile bg-ink text-xs font-bold text-white shadow-chip-sm hover:bg-navy ${expanded ? 'bottom-3.75' : 'top-3.75'}`}
      >
        View Report
      </Link>
    </div>
  );
}
