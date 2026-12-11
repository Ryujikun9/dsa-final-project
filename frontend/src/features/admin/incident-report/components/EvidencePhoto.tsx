import { useState } from 'react';
import magnifierIcon from '../../../../assets/admin/incident-report/magnifier-plus.svg';
import { Modal } from '../../../../components/Modal';
import type { ReportEvidence } from '../../../../data/admin/incidentReports';

function isVideoEvidence(evidence: ReportEvidence): boolean {
  if (evidence.contentType?.startsWith('video/')) return true;
  return /\.(mp4|mov|webm)$/i.test(evidence.fileName);
}

/** Attached photo/video with an "Inspect Full Size" preview modal over its corner (Figma 1532:11959). */
export function EvidencePhoto({ evidence }: { evidence: ReportEvidence }) {
  const [fullOpen, setFullOpen] = useState(false);
  const isVideo = isVideoEvidence(evidence);

  return (
    <>
      <div className="relative h-evidence w-259.25 overflow-hidden rounded-sheet bg-black/5">
        {isVideo ? (
          <video src={evidence.image} controls className="size-full object-contain bg-black" />
        ) : (
          <img src={evidence.image} alt={evidence.fileName} className="size-full object-cover object-center" />
        )}
        <button
          type="button"
          onClick={() => setFullOpen(true)}
          className="absolute right-3.75 bottom-2.75 flex h-11.5 w-62.75 cursor-pointer items-center gap-1.75 rounded-search border border-inspect-border bg-ink/60 pl-7.75 text-card-title font-bold text-white shadow-raised hover:bg-ink/80"
        >
          <img src={magnifierIcon} alt="" className="-mt-1 h-7.25 w-6.25" />
          Inspect Full Size
        </button>
      </div>
      {fullOpen && (
        <Modal onClose={() => setFullOpen(false)} labelledBy="evidence-full-title" tinted>
          <div className="relative flex max-h-[90vh] max-w-[90vw] flex-col gap-3 rounded-sheet bg-white p-6 shadow-modal">
            <div className="flex items-center justify-between gap-6">
              <h3 id="evidence-full-title" className="text-card-title font-bold text-navy">
                {evidence.fileName}
              </h3>
              <button
                type="button"
                onClick={() => setFullOpen(false)}
                className="cursor-pointer rounded-pill border border-outline px-4 py-1 text-subtitle font-bold text-navy hover:bg-surface"
              >
                Close
              </button>
            </div>
            {isVideo ? (
              <video src={evidence.image} controls className="max-h-[75vh] max-w-[82vw] rounded-card bg-black" />
            ) : (
              <img src={evidence.image} alt={evidence.fileName} className="max-h-[75vh] max-w-[82vw] rounded-card object-contain" />
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
