import { useState, type ReactNode } from 'react';
import { addIncidentFollowUp, buildApiAssetUrl, updateIncidentStatus } from '../../../services/api';
import { useState, type ReactNode } from 'react';
import { addIncidentFollowUp, buildApiAssetUrl, updateIncidentStatus } from '../../../services/api';
import type { IncidentTicket } from '../../../types/dashboard';
import { TicketCategoryChip } from './TicketCategoryChip';
import { TicketDetail } from './TicketDetail';
import { TicketPriorityBadge } from './TicketPriorityBadge';
import { TicketStatusPill } from './TicketStatusPill';

interface TicketCardProps {
  ticket: IncidentTicket;
  isAdmin?: boolean;
  onUpdated?: () => void;
  /** Button at the bottom right (admin: View Report, Figma 1503:9189). */
  isAdmin?: boolean;
  onUpdated?: () => void;
  /** Button at the bottom right (admin: View Report, Figma 1503:9189). */
  action?: ReactNode;
}

const ADMIN_STATUS_OPTIONS = ['PENDING', 'VERIFIED', 'DISPATCHED', 'IN_PROGRESS', 'RESOLVED', 'DUPLICATE', 'REJECTED'] as const;

function formatTimelineDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** Ticket card on Track Status with expandable timeline, follow-up submission, evidence links, and admin action/dispatch controls. */
export function TicketCard({ ticket, isAdmin = false, onUpdated, action }: TicketCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [followUpOpen, setFollowUpOpen] = useState(false);
  const [followUpMessage, setFollowUpMessage] = useState('');
  const [submittingFollowUp, setSubmittingFollowUp] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [adminStatus, setAdminStatus] = useState(ticket.status.toUpperCase());
  const [responseUnit, setResponseUnit] = useState(
    ticket.responseUnit === 'Pending Assignment' ? '' : ticket.responseUnit,
  );
  const [dispatchUpdate, setDispatchUpdate] = useState(
    ticket.dispatchUpdate === 'Awaiting dispatch' ? '' : ticket.dispatchUpdate,
  );
  const [savingAdmin, setSavingAdmin] = useState(false);

  const handleFollowUpSubmit = async () => {
    if (!followUpMessage.trim() || submittingFollowUp) return;
    setSubmittingFollowUp(true);
    setActionError(null);
    try {
      await addIncidentFollowUp(ticket.id, { message: followUpMessage.trim() });
      setFollowUpMessage('');
      setFollowUpOpen(false);
      setExpanded(true);
      onUpdated?.();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to send follow-up.');
    } finally {
      setSubmittingFollowUp(false);
    }
  };

  const handleAdminSave = async () => {
    if (savingAdmin) return;
    setSavingAdmin(true);
    setActionError(null);
    try {
      await updateIncidentStatus(ticket.id, {
        status: adminStatus,
        assignedResponseUnit: responseUnit.trim(),
        dispatchUpdate: dispatchUpdate.trim(),
        adminNotes: dispatchUpdate.trim(),
      });
      onUpdated?.();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update ticket status.');
    } finally {
      setSavingAdmin(false);
    }
  };

  const timeline = ticket.timeline ?? [];
  const evidence = ticket.evidenceFiles ?? [];

const ADMIN_STATUS_OPTIONS = ['PENDING', 'VERIFIED', 'DISPATCHED', 'IN_PROGRESS', 'RESOLVED', 'DUPLICATE', 'REJECTED'] as const;

function formatTimelineDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** Ticket card on Track Status with expandable timeline, follow-up submission, evidence links, and admin action/dispatch controls. */
export function TicketCard({ ticket, isAdmin = false, onUpdated, action }: TicketCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [followUpOpen, setFollowUpOpen] = useState(false);
  const [followUpMessage, setFollowUpMessage] = useState('');
  const [submittingFollowUp, setSubmittingFollowUp] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [adminStatus, setAdminStatus] = useState(ticket.status.toUpperCase());
  const [responseUnit, setResponseUnit] = useState(
    ticket.responseUnit === 'Pending Assignment' ? '' : ticket.responseUnit,
  );
  const [dispatchUpdate, setDispatchUpdate] = useState(
    ticket.dispatchUpdate === 'Awaiting dispatch' ? '' : ticket.dispatchUpdate,
  );
  const [savingAdmin, setSavingAdmin] = useState(false);

  const handleFollowUpSubmit = async () => {
    if (!followUpMessage.trim() || submittingFollowUp) return;
    setSubmittingFollowUp(true);
    setActionError(null);
    try {
      await addIncidentFollowUp(ticket.id, { message: followUpMessage.trim() });
      setFollowUpMessage('');
      setFollowUpOpen(false);
      setExpanded(true);
      onUpdated?.();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to send follow-up.');
    } finally {
      setSubmittingFollowUp(false);
    }
  };

  const handleAdminSave = async () => {
    if (savingAdmin) return;
    setSavingAdmin(true);
    setActionError(null);
    try {
      await updateIncidentStatus(ticket.id, {
        status: adminStatus,
        assignedResponseUnit: responseUnit.trim(),
        dispatchUpdate: dispatchUpdate.trim(),
        adminNotes: dispatchUpdate.trim(),
      });
      onUpdated?.();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update ticket status.');
    } finally {
      setSavingAdmin(false);
    }
  };

  const timeline = ticket.timeline ?? [];
  const evidence = ticket.evidenceFiles ?? [];

  return (
    <article
      aria-labelledby={`ticket-${ticket.id}`}
      className={`flex min-w-ticket flex-col rounded-sheet bg-card pt-8 pr-6 pb-6 pl-8.75 shadow-raised ${action ? 'min-h-admin-ticket-h' : 'min-h-ticket-h'}`}
      className={`flex min-w-ticket flex-col rounded-sheet bg-card pt-8 pr-6 pb-6 pl-8.75 shadow-raised ${action ? 'min-h-admin-ticket-h' : 'min-h-ticket-h'}`}
    >
      <div className="flex items-center">
        <h2 id={`ticket-${ticket.id}`} className="w-88.25 text-ticket-id font-bold text-ink-soft">
          {ticket.id}
        </h2>
        <TicketPriorityBadge priority={ticket.priority} />
        <span className="ml-3.75">
          <TicketCategoryChip label={ticket.category} />
        </span>
        <span className="ml-auto">
          <TicketStatusPill status={ticket.status} />
        </span>
      </div>
      <p className="mt-2.75 text-step-title font-bold text-navy">{ticket.location}</p>
      <div className="mr-4.75 flex flex-col">
        <hr className="mt-3.25 border-ticket-rule" />
        <p className="mt-5.75 text-xl leading-normal text-ticket-ink">{ticket.summary}</p>
        <hr className="mt-5.5 border-ticket-rule" />
        <div className="mt-6 flex">
          <TicketDetail className="w-80.75" label="Assigned Response Unit" value={ticket.responseUnit} valueClass="font-bold text-ink-soft" />
          <TicketDetail className="w-71.75" label="Authorities Notified" value={ticket.authoritiesNotified} valueClass="font-semibold text-success" />
          <TicketDetail className="w-53.75" label="Dispatch Update" value={ticket.dispatchUpdate} valueClass="font-semibold text-primary" />
          <TicketDetail label={`Reported By (${ticket.reportedAt})`} value={ticket.reportedBy} valueClass="font-semibold text-black" />
        </div>

        {!action && (
          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-ticket-rule pt-4">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="cursor-pointer rounded-pill border border-outline bg-white px-4 py-1.5 text-sm font-bold text-navy hover:bg-surface"
            >
              {expanded ? 'Hide Timeline' : `Report Status Timeline (${timeline.length})`}
            </button>
            <button
              type="button"
              onClick={() => {
                setExpanded(true);
                setFollowUpOpen((prev) => !prev);
              }}
              className="cursor-pointer rounded-pill bg-primary px-4 py-1.5 text-sm font-bold text-white hover:brightness-110"
            >
              Add Follow-up
            </button>
            <a
              href="tel:09205550102"
              className="rounded-pill border border-primary/40 bg-white px-4 py-1.5 text-sm font-bold text-primary hover:bg-primary/5"
            >
              Call Desk (0920-555-0102)
            </a>
            {evidence.length > 0 && (
              <div className="ml-auto flex flex-wrap items-center gap-2">
                {evidence.map((item) => (
                  <a
                    key={item.attachmentId}
                    href={buildApiAssetUrl(item.downloadUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-card border border-outline bg-white px-3 py-1 text-xs font-semibold text-primary hover:underline"
                  >
                    {item.fileName}
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {actionError && (
          <p role="alert" className="mt-2 text-sm font-semibold text-exit">
            {actionError}
          </p>
        )}

        {followUpOpen && (
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={followUpMessage}
              onChange={(event) => setFollowUpMessage(event.target.value)}
              placeholder="Add follow-up update for barangay dispatchers..."
              className="h-10 flex-1 rounded-search border border-outline bg-white px-4 text-sm text-navy outline-none focus:border-primary"
            />
            <button
              type="button"
              onClick={() => void handleFollowUpSubmit()}
              disabled={submittingFollowUp || !followUpMessage.trim()}
              className="cursor-pointer rounded-search bg-navy px-4 text-sm font-bold text-white disabled:opacity-50"
            >
              {submittingFollowUp ? 'Sending...' : 'Send'}
            </button>
          </div>
        )}

        {expanded && (
          <div className="mt-4 space-y-3 rounded-card border border-ticket-rule bg-white/70 p-4">
            {timeline.length === 0 ? (
              <p className="text-sm text-placeholder">No timeline updates recorded yet.</p>
            ) : (
              <ul className="space-y-2">
                {timeline.map((entry, index) => (
                  <li key={`${entry.createdAt}-${index}`} className="flex items-start justify-between gap-4 border-b border-ticket-rule/50 pb-2 last:border-b-0 last:pb-0">
                    <div>
                      <span className="text-xs font-extrabold uppercase text-primary">
                        {entry.status} • {entry.eventType.replace(/_/g, ' ')}
                      </span>
                      <p className="text-sm font-medium text-navy">{entry.note}</p>
                      <span className="text-xs text-placeholder">By {entry.actor}</span>
                    </div>
                    <span className="shrink-0 text-xs text-placeholder">{formatTimelineDate(entry.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}

            {isAdmin && (
              <div className="mt-3 grid grid-cols-[160px_1fr_1fr_auto] gap-2 border-t border-ticket-rule pt-3">
                <select
                  aria-label="Update status"
                  value={adminStatus}
                  onChange={(event) => setAdminStatus(event.target.value)}
                  className="h-9 rounded-card border border-outline bg-white px-2 text-sm font-semibold text-navy"
                >
                  {ADMIN_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={responseUnit}
                  onChange={(event) => setResponseUnit(event.target.value)}
                  placeholder="Assigned Response Unit"
                  className="h-9 rounded-card border border-outline bg-white px-3 text-sm text-navy"
                />
                <input
                  type="text"
                  value={dispatchUpdate}
                  onChange={(event) => setDispatchUpdate(event.target.value)}
                  placeholder="Dispatch Update (e.g. 4 mins away)"
                  className="h-9 rounded-card border border-outline bg-white px-3 text-sm text-navy"
                />
                <button
                  type="button"
                  onClick={() => void handleAdminSave()}
                  disabled={savingAdmin}
                  className="cursor-pointer rounded-card bg-primary px-4 text-sm font-bold text-white hover:brightness-110 disabled:opacity-50"
                >
                  {savingAdmin ? 'Saving...' : 'Update'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      {action && <div className="mt-auto pt-4 flex justify-end">{action}</div>}
    </article>
  );
}
