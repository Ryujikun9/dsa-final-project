import phoneIcon from '../../../../assets/incident-report/phone.png';
import pinIcon from '../../../../assets/incident-report/pin.png';
import userIcon from '../../../../assets/incident-report/user.png';
import dateTimeIcon from '../../../../assets/admin/incident-report/date-time.svg';
import roleIcon from '../../../../assets/admin/incident-report/role.svg';
import { ExitTab } from '../../../../components/ExitTab';
import { Modal } from '../../../../components/Modal';
import type { IncidentReportDetail } from '../../../../data/admin/incidentReports';
import { INCIDENT_CATEGORIES, INCIDENT_PRIORITIES } from '../../../../data/incidentReport';
import type { IncidentTicket } from '../../../../types/dashboard';
import { TicketCategoryChip } from '../../../incident-report/track/TicketCategoryChip';
import { TicketPriorityBadge } from '../../../incident-report/track/TicketPriorityBadge';
import { TicketStatusPill } from '../../../incident-report/track/TicketStatusPill';
import { ActivityTimeline } from './ActivityTimeline';
import { AuthoritiesPill } from './AuthoritiesPill';
import { CategoryBox } from './CategoryBox';
import { EvidencePhoto } from './EvidencePhoto';
import { HazardChip } from './HazardChip';
import { LabeledDetail } from './LabeledDetail';
import { MetaPill } from './MetaPill';
import { PriorityBox } from './PriorityBox';
import { ReporterField } from './ReporterField';
import { ReviewDecisionFooter, type ReviewDecisionValues } from './ReviewDecisionFooter';
import { ReviewSection } from './ReviewSection';

interface ReportReviewModalProps {
  ticket: IncidentTicket;
  detail: IncidentReportDetail;
  saving?: boolean;
  saveError?: string | null;
  onFinish: (values: ReviewDecisionValues) => Promise<void> | void;
  onClose: () => void;
}

const TITLE_ID = 'report-review-title';

/** View Report panel (Figma 1571:11723): the whole report in one scrollable panel over the list. */
export function ReportReviewModal({
  ticket,
  detail,
  saving = false,
  saveError = null,
  onFinish,
  onClose,
}: ReportReviewModalProps) {
  const category = INCIDENT_CATEGORIES.find((choice) => choice.value === detail.category);
  const priority = INCIDENT_PRIORITIES.find((choice) => choice.value === ticket.priority);

  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} tinted>
      <div className="relative">
        <ExitTab onExit={onClose} className="absolute top-11.25 left-full" />
        <div className="scroll-rounded flex h-review-h w-review flex-col overflow-y-auto rounded-review bg-white">
          <header className="flex shrink-0 items-center pt-11.25 pb-9.5 pl-10">
            <p className="text-body font-bold text-review-label">REPORT REVIEW</p>
            <h2 id={TITLE_ID} className="ml-4.25 text-ink-soft font-heading text-display">
              {ticket.id}
            </h2>
            <span className="ml-4.75">
              <TicketPriorityBadge priority={ticket.priority} />
            </span>
            <span className="ml-2.5">
              <TicketStatusPill status={ticket.status} />
            </span>
            <span className="ml-2.5">
              <TicketCategoryChip label={ticket.category} size="review" />
            </span>
          </header>
          <hr className="shrink-0 border-black/25" />

          <div className="flex flex-col gap-9.5 pt-9.25 pb-8.5 pl-11.25">
            <ReviewSection
              number={1}
              title="Reporter Information & Submission Metadata"
              aside={<MetaPill className="text-review-meta-ink">Submitted: {detail.submittedAt}</MetaPill>}
              className="pb-7.5"
            >
              <div className="mt-9 flex pl-13.75">
                <ReporterField className="w-87.5" icon={userIcon} iconClass="size-6.25" label="Full Name" value={detail.reporter.name} />
                <ReporterField className="w-101.75" icon={roleIcon} iconClass="size-7.5" label="Affiliation/Role" value={detail.reporter.role} />
                <ReporterField icon={phoneIcon} iconClass="size-7" label="Mobile Number" value={detail.reporter.mobile} />
              </div>
              <hr className="mt-8.25 mr-8.75 ml-8 border-ticket-rule" />
              <div className="mt-3.25 flex items-center justify-between pr-6 pl-8">
                <p className="text-body font-semibold text-review-muted">Public Log Privacy Preference:</p>
                <MetaPill className="text-review-pill-ink">{detail.privacy}</MetaPill>
              </div>
            </ReviewSection>

            <ReviewSection number={2} title="Incident Classification & Priority Assessment" headerClass="pt-5.75" className="pb-5.75">
              <div className="mt-5.5 ml-8.25 flex gap-4.75">
                {category && <CategoryBox category={category} />}
                {priority && <PriorityBox priority={priority} />}
              </div>
            </ReviewSection>

            <ReviewSection
              number={3}
              title="Location, Date/Time Observed & External Authorities Status"
              headerClass="pt-7.25"
              className="pb-5.5"
            >
              <div className="mt-6 ml-6.25 flex">
                <LabeledDetail className="w-152" icon={pinIcon} label="Purok / Street / Nearest Landmark" value={detail.location} valueClass="text-ticket-ink" />
                <LabeledDetail icon={dateTimeIcon} label="Date & Time Observed" value={detail.observedAt} valueClass="text-black" />
              </div>
              <hr className="mt-7.5 mr-8.75 ml-8 border-ticket-rule" />
              <div className="mt-3.25 flex items-center pl-8">
                <p className="w-150.25 text-body font-semibold text-review-muted">
                  Authorities Notified (Police / 911 / BFP / CDRRMO):
                </p>
                <AuthoritiesPill label={detail.authorities} />
              </div>
            </ReviewSection>

            <ReviewSection number={4} title="Incident Details, Hazard Tags & Full Description" className="pb-6.25">
              {detail.hazards.length > 0 ? (
                <ul className="mt-6.25 ml-7.25 flex flex-wrap gap-3.5">
                  {detail.hazards.map((hazard) => (
                    <li key={hazard}>
                      <HazardChip label={hazard} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 ml-7.25 text-body font-medium text-review-caption">No specific hazard tags selected.</p>
              )}
              <p className="mt-6.5 ml-7.25 min-h-40 w-261.25 rounded-search border border-review-box-border bg-notes px-7.5 py-6 text-body leading-normal whitespace-pre-line text-black">
                {detail.description}
              </p>
            </ReviewSection>

            <ReviewSection
              number={5}
              title="Photo / Video Evidence"
              aside={
                detail.evidence && (
                  <p className="text-body">
                    <span className="font-bold text-file-link">{detail.evidence.fileName}</span>
                    <span className="ml-4 font-medium text-file-meta">• {detail.evidence.meta}</span>
                  </p>
                )
              }
              className="pb-6"
            >
              {detail.evidence ? (
                <div className="mt-7.75 ml-8.25">
                  <EvidencePhoto evidence={detail.evidence} />
                </div>
              ) : (
                <p className="mt-6 ml-8.25 text-card-title font-medium text-review-caption">No photo or video was attached to this report.</p>
              )}
            </ReviewSection>

            <ReviewSection number={6} title="Dispatch & Review Activity History" className="pb-10">
              <div className="mt-8.75 ml-11.75">
                <ActivityTimeline items={detail.activity} />
              </div>
            </ReviewSection>
          </div>

          <hr className="shrink-0 border-black/25" />
          <ReviewDecisionFooter
            key={`${ticket.id}-${detail.decision}-${detail.responseUnit}-${detail.remarks}`}
            decision={detail.decision}
            responseUnit={detail.responseUnit}
            remarks={detail.remarks}
            saving={saving}
            error={saveError}
            onFinish={onFinish}
            onClose={onClose}
          />
        </div>
      </div>
    </Modal>
  );
}
