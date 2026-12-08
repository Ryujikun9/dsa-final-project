import { useState, type ReactNode } from 'react';
import closeIcon from '../../../assets/close.svg';
import phoneIcon from '../../../assets/incident-report/phone.png';
import pinIcon from '../../../assets/incident-report/pin.png';
import userIcon from '../../../assets/incident-report/user.png';
import chevronIcon from '../../../assets/admin/incident-report/chevron-down.svg';
import dateTimeIcon from '../../../assets/admin/incident-report/date-time.svg';
import magnifierIcon from '../../../assets/admin/incident-report/magnifier-plus.svg';
import roleIcon from '../../../assets/admin/incident-report/role.svg';
import { REVIEW_STATUSES, type IncidentReportDetail } from '../../../data/admin/incidentReports';
import { INCIDENT_CATEGORIES, INCIDENT_PRIORITIES } from '../../../data/incidentReport';
import { StatusMenu } from '../../../features/admin/incident-report/components/StatusMenu';
import type { IncidentTicket } from '../../../types/dashboard';
import { MobileTicketCategory, MobileTicketPriority, MobileTicketStatus } from '../../features/incident-report/track/MobileTicketCard';
import { MobileBottomSheet } from '../../features/queue/components/MobileBottomSheet';

interface MobileReportReviewSheetProps {
  ticket: IncidentTicket;
  detail: IncidentReportDetail;
  onClose: () => void;
}

const TITLE_ID = 'mobile-report-review-title';

const PRIORITY_TEXT = {
  critical: 'text-priority-critical',
  high: 'text-warning',
  medium: 'text-primary',
  low: 'text-success',
} as const;

function Section({ number, title, aside, children }: { number: number; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col rounded-sheet bg-card px-4 pt-4 pb-4 shadow-raised">
      <header className="flex items-start justify-between gap-2">
        <h3 className="text-xs leading-normal font-extrabold text-review-section uppercase">
          {number}. {title}
        </h3>
        {aside}
      </header>
      {children}
    </section>
  );
}

function Field({ icon, label, value, iconClass = 'size-5' }: { icon: string; label: string; value: string; iconClass?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center">
        <img src={icon} alt="" className={iconClass} />
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="text-inv-2xs font-extrabold text-review-label uppercase">{label}</span>
        <span className="text-base leading-tight font-bold text-ink-soft">{value}</span>
      </div>
    </div>
  );
}

/**
 * View Report on mobile (Figma 1956:24337): the whole report in a sheet that slides up over the list,
 * with the same six sections and decision footer as the desktop panel. The status choice is local only.
 */
export function MobileReportReviewSheet({ ticket, detail, onClose }: MobileReportReviewSheetProps) {
  const category = INCIDENT_CATEGORIES.find((choice) => choice.value === detail.category);
  const priority = INCIDENT_PRIORITIES.find((choice) => choice.value === ticket.priority);
  const [status, setStatus] = useState(detail.decision);
  const [statusOpen, setStatusOpen] = useState(false);
  const currentStatus = REVIEW_STATUSES.find((option) => option.value === status) ?? REVIEW_STATUSES[0];

  return (
    <MobileBottomSheet labelledBy={TITLE_ID} onClose={onClose} className="h-[calc(100dvh-24px)]">
      {(close) => {
        const handleFinish = () => {
          // TODO(unconnected): no backend; Finish only closes the panel, like desktop.
          close();
        };
        return (
          <div className="flex min-h-0 flex-1 flex-col">
            <header className="relative shrink-0 border-b border-black/25 px-4 pt-8 pb-4">
              <p className="text-xs font-black text-review-label">REPORT REVIEW</p>
              <h2 id={TITLE_ID} className="text-3xl leading-tight font-black text-ink-soft">
                {ticket.id}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <MobileTicketPriority priority={ticket.priority} />
                <MobileTicketCategory label={ticket.category} />
                <MobileTicketStatus status={ticket.status} />
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close report"
                className="absolute top-7 right-4 flex size-9 cursor-pointer items-center justify-center rounded-full hover:bg-black/5"
              >
                <img src={closeIcon} alt="" className="size-3.5" />
              </button>
            </header>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto bg-white px-3.5 py-4">
              <Section
                number={1}
                title="Reporter Information & Submission Metadata"
                aside={
                  <span className="shrink-0 rounded-pill bg-review-meta px-2.5 py-1 text-inv-2xs font-bold text-review-meta-ink">
                    Submitted: {detail.submittedAt}
                  </span>
                }
              >
                <div className="mt-4 flex flex-col gap-3 pl-1">
                  <Field icon={userIcon} label="Full Name" value={detail.reporter.name} />
                  <Field icon={roleIcon} label="Affiliation/Role" value={detail.reporter.role} iconClass="size-6" />
                  <Field icon={phoneIcon} label="Mobile Number" value={detail.reporter.mobile} iconClass="size-5.5" />
                </div>
                <hr className="mt-4 border-ticket-rule" />
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-review-muted">Public Log Privacy Preference:</p>
                  <span className="rounded-pill bg-review-meta px-2.5 py-1 text-xs font-bold text-review-pill-ink">{detail.privacy}</span>
                </div>
              </Section>

              <Section number={2} title="Incident Classification & Priority Assessment">
                <div className="mt-4 flex flex-col gap-3">
                  {category && (
                    <div className="flex flex-col items-center rounded-search border border-review-box-border bg-review-box py-3">
                      <span className="text-xs font-extrabold text-review-label">INCIDENT CATEGORY</span>
                      <span className="mt-2 flex items-center gap-3">
                        <img src={category.icon} alt="" className="size-7" />
                        <span className="text-2xl font-black text-ink-soft">{category.label}</span>
                      </span>
                    </div>
                  )}
                  {priority && (
                    <div className="flex flex-col items-center rounded-search border border-review-box-border bg-review-box py-3">
                      <span className="text-xs font-extrabold text-review-label">URGENCY / PRIORITY LEVEL</span>
                      <span className="mt-2 flex items-start gap-2">
                        <img src={priority.icon} alt="" className="mt-0.5 size-7" />
                        <span className="flex flex-col">
                          <span className={`text-lg leading-tight font-bold ${PRIORITY_TEXT[priority.value]}`}>{priority.label}</span>
                          <span className="text-sm text-placeholder">{priority.description}</span>
                        </span>
                      </span>
                    </div>
                  )}
                </div>
              </Section>

              <Section number={3} title="Location, Date/Time Observed & External Authorities Status">
                <div className="mt-4 flex flex-col gap-3 pl-1">
                  <Field icon={pinIcon} label="Purok / Street / Nearest Landmark" value={detail.location} iconClass="h-7 w-5" />
                  <Field icon={dateTimeIcon} label="Date & Time Observed" value={detail.observedAt} iconClass="size-6" />
                </div>
                <hr className="mt-4 border-ticket-rule" />
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-review-muted">Authorities Notified (Police / 911 / BFP / CDRRMO):</p>
                  <span
                    className={`flex shrink-0 items-center gap-2 rounded-pill px-3 py-1.5 text-xs font-black shadow-raised ${
                      detail.authorities ? 'bg-status-resolved text-notified-ink' : 'bg-review-meta text-review-pill-ink'
                    }`}
                  >
                    <span className={`size-2.5 rounded-full ${detail.authorities ? 'bg-notified-dot' : 'bg-review-label'}`} />
                    {detail.authorities ?? 'NOT NOTIFIED'}
                  </span>
                </div>
              </Section>

              <Section number={4} title="Incident Details, Hazard Tags & Full Description">
                <ul className="mt-4 flex flex-wrap gap-2">
                  {detail.hazards.map((hazard) => (
                    <li
                      key={hazard}
                      className="rounded-search border border-hazard-line bg-hazard px-3 py-1.5 text-xs font-semibold text-hazard-ink shadow-raised"
                    >
                      + {hazard}
                    </li>
                  ))}
                </ul>
                <p className="mt-3.5 rounded-search border border-review-box-border bg-notes px-4 py-3.5 text-sm leading-normal text-black">
                  {detail.description}
                </p>
              </Section>

              <Section number={5} title="Photo / Video Evidence">
                {detail.evidence ? (
                  <>
                    <p className="mt-2 text-xs">
                      <span className="font-bold text-file-link">{detail.evidence.fileName}</span>
                      <span className="ml-2 font-medium text-file-meta">• {detail.evidence.meta}</span>
                    </p>
                    <div className="relative mt-3 h-48 overflow-hidden rounded-sheet">
                      <img src={detail.evidence.image} alt={detail.evidence.fileName} className="size-full object-cover object-[50%_76%]" />
                      <span className="absolute right-2.5 bottom-2.5 flex h-8 items-center gap-1.5 rounded-search border border-inspect-border bg-card/20 px-3 text-xs font-bold text-white shadow-raised">
                        <img src={magnifierIcon} alt="" className="h-4.5 w-4" />
                        Inspect Full Size
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="mt-3 text-sm font-medium text-review-caption">No photo or video was attached to this report.</p>
                )}
              </Section>

              <Section number={6} title="Dispatch & Review Activity History">
                <ol className="mt-4 flex flex-col pl-1">
                  {detail.activity.map((item, index) => {
                    const last = index === detail.activity.length - 1;
                    return (
                      <li key={item.time + item.text} className={`flex gap-3 ${last ? '' : 'min-h-17'}`}>
                        <span className="flex w-3.5 shrink-0 flex-col items-center pt-1">
                          <span className="size-3.5 rounded-full bg-timeline-dot" />
                          {!last && <span className="mt-1 w-0.5 flex-1 bg-timeline-line" />}
                        </span>
                        <div className="flex flex-col pb-3 text-sm leading-normal">
                          <span className="font-bold text-review-caption">{item.time}</span>
                          <span className="font-medium text-black">{item.text}</span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </Section>
            </div>

            <footer className="shrink-0 border-t border-black/25 bg-white px-4 pt-3 pb-4">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1.5">
                  <p className="text-inv-2xs font-extrabold text-decision-label">ADMIN DECISION / STATUS</p>
                  <div className="relative">
                    <button
                      type="button"
                      aria-haspopup="listbox"
                      aria-expanded={statusOpen}
                      onClick={() => setStatusOpen((isOpen) => !isOpen)}
                      className="flex h-11 w-full cursor-pointer items-center gap-2 rounded-search border border-decision-border bg-decision px-3 text-sm font-semibold text-black shadow-raised"
                    >
                      <span className={`size-3 shrink-0 rounded-full ${currentStatus.dot}`} />
                      <span className="truncate">{currentStatus.label}</span>
                      <img src={chevronIcon} alt="" className={`ml-auto h-2.5 w-4 transition ${statusOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {statusOpen && (
                      <StatusMenu
                        value={status}
                        onSelect={(next) => {
                          setStatus(next);
                          setStatusOpen(false);
                        }}
                      />
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <p className="text-inv-2xs font-extrabold text-decision-label">ASSIGNED RESPONSE UNIT</p>
                  <p className="flex min-h-11 items-center rounded-search border border-decision-border bg-decision px-3 text-sm leading-tight font-semibold text-black">
                    {detail.responseUnit}
                  </p>
                </div>
              </div>
              <div className="mt-2.5 flex items-center gap-2.5">
                <p className="shrink-0 text-xs font-bold text-review-caption">Dispatch / Admin Remarks:</p>
                <p className="flex h-9 min-w-0 flex-1 items-center rounded-search border border-remarks-border bg-white px-3 text-sm font-semibold text-file-meta shadow-raised">
                  {detail.remarks}
                </p>
              </div>
              <div className="mt-3.5 flex gap-2.5">
                <button
                  type="button"
                  onClick={close}
                  className="h-11 min-w-0 flex-1 basis-0 cursor-pointer rounded-search border border-cancel-border bg-white text-base font-bold text-review-caption hover:bg-notes"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleFinish}
                  className="h-11 min-w-0 flex-1 basis-0 cursor-pointer rounded-search bg-finish text-base font-bold text-white hover:brightness-125"
                >
                  Finish
                </button>
              </div>
            </footer>
          </div>
        );
      }}
    </MobileBottomSheet>
  );
}
