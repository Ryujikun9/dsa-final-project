import downloadIcon from '../../../assets/info-center/download.svg';
import { Button } from '../../../components/Button';
import type { DisasterGuide } from '../../../types/infoCenter';
import { downloadGuidePdf } from '../guidePdf';

interface DownloadPdfButtonProps {
  guide: DisasterGuide;
}

/** Saves the whole guide (before, during and after) as a PDF. */
export function DownloadPdfButton({ guide }: DownloadPdfButtonProps) {
  return (
    <Button size="wide" onClick={() => downloadGuidePdf(guide)} aria-label={`Download ${guide.title} as PDF`}>
      <img src={downloadIcon} alt="" className="size-8" />
      Download PDF
    </Button>
  );
}
