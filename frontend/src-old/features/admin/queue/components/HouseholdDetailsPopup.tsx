import { useState } from 'react';
import arrowUpRightIcon from '../../../../assets/admin/queue/arrow-up-right.svg';
import calendarIcon from '../../../../assets/admin/queue/calendar-grey.svg';
import checkIcon from '../../../../assets/admin/queue/check-white.svg';
import elderlyIcon from '../../../../assets/admin/queue/elderly.svg';
import familyIcon from '../../../../assets/admin/queue/family-group.svg';
import uploadIcon from '../../../../assets/admin/queue/file-upload.svg';
import heartIcon from '../../../../assets/admin/queue/heart-pulse.svg';
import houseIcon from '../../../../assets/admin/queue/house.svg';
import starLow from '../../../../assets/admin/queue/star-low.svg';
import starMid from '../../../../assets/admin/queue/star-mid.svg';
import starHigh from '../../../../assets/admin/queue/star-small.svg';
import wheelchairIcon from '../../../../assets/admin/queue/wheelchair.svg';
import { Modal } from '../../../../components/Modal';
import {
  VULNERABILITY_DOCUMENTS,
  type ClaimStatus,
  type HouseholdRequest,
  type QueuePriority,
  type Vulnerability,
} from '../../../../data/admin/queue';
import { PopupCloseButton } from './CloseButton';
import { DocumentCard } from './DocumentCard';
import { DocumentsPopup } from './DocumentsPopup';

const TITLE_ID = 'admin-queue-household-title';

const PRIORITY_CHIP: Record<QueuePriority, { label: string; star: string; className: string }> = {
  high: { label: 'High Priority', star: starHigh, className: 'border-aq-chip-high-border bg-aq-chip-high text-aq-high-title' },
  mid: { label: 'Mid Priority', star: starMid, className: 'border-aq-mid bg-aq-mid/40 text-aq-mid-title' },
  low: { label: 'Low Priority', star: starLow, className: 'border-aq-low-card bg-aq-low-card/40 text-aq-low-title' },
};

const VULNERABILITY_CHIP: Record<Vulnerability, { label: string; icon: string; className: string; iconClass: string }> = {
  senior: { label: 'Senior Citizen', icon: elderlyIcon, className: 'w-31.75 border-aq-senior-border bg-aq-senior text-aq-senior-ink', iconClass: 'size-4.75' },
  pwd: { label: 'Person with Disability (PWD)', icon: wheelchairIcon, className: 'w-53.5 border-aq-pwd-border bg-aq-pwd text-primary', iconClass: 'ml-0.75 size-4' },
  'single-parent': { label: 'Single Parent', icon: familyIcon, className: 'pr-2.5 border-aq-senior-border bg-aq-senior text-aq-senior-ink', iconClass: 'size-4.75' },
  pregnant: { label: 'Pregnant / Lactating', icon: heartIcon, className: 'pr-2.5 border-aq-pwd-border bg-aq-pwd text-primary', iconClass: 'size-4.5' },
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Dec 9, 2026 | 08:15 AM" from 2026-12-09T08:15. */
function submittedLabel(at: string) {
  const [date, time] = at.split('T');
  const [y, m, d] = date.split('-').map(Number);
  const [h, min] = time.split(':').map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${MONTHS[m - 1]} ${d}, ${y} | ${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

function SectionTitle({ icon, iconClass, children }: { icon: string; iconClass: string; children: string }) {
  return (
    <h3 className="flex items-center text-caption text-aq-section">
      <img src={icon} alt="" className={iconClass} />
      {children}
    </h3>
  );
}

function Field({ label, value, className, bold = false }: { label: string; value: string; className: string; bold?: boolean }) {
  return (
    <div className="flex flex-col">
      <span className="ml-0.5 text-xs text-aq-section">{label}</span>
      <span
        className={`mt-2.25 flex h-9.5 items-center truncate rounded-md border border-aq-field-border bg-dropzone text-aq-range text-black ${bold ? 'pl-3.75 font-bold' : 'pl-3'} ${className}`}
      >
        {value}
      </span>
    </div>
  );
}

interface HouseholdDetailsPopupProps {
  request: HouseholdRequest;
  status: ClaimStatus;
  onMarkClaimed: () => void;
  onClose: () => void;
}

/**
 * Household Details popup (Figma 1851:22089): the request summary, household information, declared
 * vulnerabilities and uploaded IDs. View All Documents (1887:11347) opens the IDs full size (1887:11245);
 * Mark as Claimed (1884:9486) sets the claim status to Claimed.
 */
export function HouseholdDetailsPopup({ request, status, onMarkClaimed, onClose }: HouseholdDetailsPopupProps) {
  const [documentsOpen, setDocumentsOpen] = useState(false);
  const priority = PRIORITY_CHIP[request.priority];
  // Live requests carry their uploaded IDs; the old sample rows fall back to the sample images.
  const documents =
    request.documents ??
    request.vulnerabilities.flatMap((item) => (VULNERABILITY_DOCUMENTS[item] ? [VULNERABILITY_DOCUMENTS[item]] : []));
  const claimed = status === 'claimed';

  return (
    <>
      <Modal onClose={onClose} labelledBy={TITLE_ID} contained closeOnBackdrop tinted>
        {(close) => (
          <section className="w-168.5 rounded-[18px] bg-white font-sans shadow-raised">
            <header className="flex h-24.25 items-start border-b border-aq-rule pt-5.25 pl-8">
              <span className="flex size-13 items-center justify-center rounded-full bg-aq-avatar">
                <img src={familyIcon} alt="" className="size-10.25" />
              </span>
              <div className="ml-3.75 pt-1">
                <h2 id={TITLE_ID} className="font-display text-aq-detail-title leading-7 font-bold text-black">
                  Household Details
                </h2>
                <p className="font-display text-aq-range leading-none text-black">
                  <strong>REF: </strong>
                  {request.referenceNo}
                </p>
              </div>
            </header>

            <div className="px-5.5 pt-4.5">
              <div className="relative flex h-18.25 items-center rounded-md border border-aq-box-border bg-dropzone pl-5">
                <span className={`flex h-7.25 w-30 items-center gap-1 rounded-full border pl-1.25 text-caption font-bold ${priority.className}`}>
                  <img src={priority.star} alt="" className="h-3.75 w-4" />
                  {priority.label}
                </span>
                <span className="ml-1.5 flex h-7 items-center rounded-full border border-aq-chip-queue-border bg-aq-chip-queue px-1.75 text-caption font-bold text-primary">
                  Queue No. {request.queueNo}
                </span>
                <img src={calendarIcon} alt="" className="ml-7.75 size-5.25" />
                <span className="mt-1.5 ml-1.5 text-aq-tiny text-aq-submitted">Submitted {submittedLabel(request.submittedAt)}</span>
                <span
                  className={`absolute top-5.75 right-5 flex h-6.75 w-22.75 items-center justify-center rounded-card font-display text-caption ${
                    claimed ? 'bg-aq-claimed text-aq-claimed-ink' : 'bg-aq-unclaimed text-black'
                  }`}
                >
                  {claimed ? 'Claimed' : 'Unclaimed'}
                </span>
              </div>

              <div className="mt-5.25 ml-0.25">
                <SectionTitle icon={houseIcon} iconClass="mr-1.75 size-4.75">HOUSEHOLD INFORMATION</SectionTitle>
              </div>
              <div className="mt-3.75 ml-1.5 flex gap-4.75">
                <Field label="Representative Name" value={request.representative} className="w-74.75" bold />
                <Field label="Contact Number" value={request.contact} className="w-74.75" />
              </div>
              <div className="mt-4.5 ml-1.5">
                <Field label="Address" value={request.address} className="w-fit max-w-full pr-4" />
              </div>

              <div className="mt-5">
                <SectionTitle icon={heartIcon} iconClass="mr-2 size-5.5">DECLARED VULNERABILITIES</SectionTitle>
              </div>
              <div className="mt-3.25 ml-1.5 flex h-7.5 items-center">
                {request.vulnerabilities.length === 0 ? (
                  <span className="text-caption text-aq-section">None declared</span>
                ) : (
                  <span className="flex gap-0.75">
                    {request.vulnerabilities.map((item) => {
                      const chip = VULNERABILITY_CHIP[item];
                      return (
                        <span key={item} className={`flex h-7.5 items-center gap-1.75 rounded-md border pl-1.25 text-caption ${chip.className}`}>
                          <img src={chip.icon} alt="" className={chip.iconClass} />
                          {chip.label}
                        </span>
                      );
                    })}
                  </span>
                )}
                {documents.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setDocumentsOpen(true)}
                    aria-haspopup="dialog"
                    className={`mr-0.25 ml-auto flex h-6.75 w-48.5 cursor-pointer items-center justify-between rounded-md border border-aq-box-border pr-2 pl-2.25 text-aq-tiny text-black transition ${
                      documentsOpen ? 'bg-aq-tab' : 'bg-dropzone hover:bg-aq-tab'
                    }`}
                  >
                    View All Documents (Full Size)
                    <img src={arrowUpRightIcon} alt="" className="size-3.75" />
                  </button>
                )}
              </div>

              <div className="mt-4.5">
                <SectionTitle icon={uploadIcon} iconClass="mr-1.75 -ml-0.25 size-6">UPLOADED DOCUMENTATION</SectionTitle>
              </div>
              <div className="mt-3.25 ml-2.75 flex h-43 gap-5.5 overflow-x-auto">
                {documents.length === 0 ? (
                  <span className="text-caption text-aq-section">No documents uploaded</span>
                ) : (
                  documents.map((document) => <DocumentCard key={document.name} document={document} size="small" />)
                )}
              </div>
            </div>

            <footer className="mt-7.5 flex h-17.75 items-center justify-between border-t border-aq-rule pr-8 pl-7.5">
              <PopupCloseButton onClick={close} className="w-44.75" />
              <button
                type="button"
                onClick={onMarkClaimed}
                disabled={claimed}
                className={`flex h-9.75 w-44.75 items-center gap-1.25 rounded-lg pl-3 text-base text-white transition ${
                  claimed ? 'cursor-default bg-aq-claim-pressed' : 'cursor-pointer bg-aq-claim hover:bg-aq-claim-pressed active:bg-aq-claim-pressed'
                }`}
              >
                <img src={checkIcon} alt="" className="size-6" />
                {claimed ? 'Claimed' : 'Mark as Claimed'}
              </button>
            </footer>
          </section>
        )}
      </Modal>
      {documentsOpen && <DocumentsPopup documents={documents} onClose={() => setDocumentsOpen(false)} />}
    </>
  );
}
