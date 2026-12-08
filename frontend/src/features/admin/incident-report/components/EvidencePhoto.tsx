import magnifierIcon from '../../../../assets/admin/incident-report/magnifier-plus.svg';
import type { ReportEvidence } from '../../../../data/admin/incidentReports';

/** Attached photo with an "Inspect Full Size" button over its corner (Figma 1532:11959). */
export function EvidencePhoto({ evidence }: { evidence: ReportEvidence }) {
  const handleInspect = () => {
    // TODO(unconnected): Inspect Full Size has no destination in Figma; admin is static.
  };

  return (
    <div className="relative h-evidence w-259.25 overflow-hidden rounded-sheet">
      {/* Figma crops the photo to its lower part (image top at -64%). */}
      <img src={evidence.image} alt={evidence.fileName} className="size-full object-cover object-[50%_76%]" />
      <button
        type="button"
        onClick={handleInspect}
        className="absolute right-3.75 bottom-2.75 flex h-11.5 w-62.75 cursor-pointer items-center gap-1.75 rounded-search border border-inspect-border bg-card/20 pl-7.75 text-xl font-bold text-white shadow-raised hover:bg-card/30"
      >
        <img src={magnifierIcon} alt="" className="-mt-1 h-7.25 w-6.25" />
        Inspect Full Size
      </button>
    </div>
  );
}
