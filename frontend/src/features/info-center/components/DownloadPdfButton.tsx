import downloadIcon from '../../../assets/info-center/download.svg';
import { Button } from '../../../components/Button';
import { downloadGuidePdf } from '../../../lib/guidePdf';
import type { DisasterGuide } from '../../../types/infoCenter';

interface DownloadPdfButtonProps {
  guide: DisasterGuide;
}

/** Downloads the guide's Before, During and After content as a PDF. */
export function DownloadPdfButton({ guide }: DownloadPdfButtonProps) {
  return (
    <Button size="wide" onClick={() => downloadGuidePdf(guide)} aria-label={`Download ${guide.title} as PDF`}>
      <img src={downloadIcon} alt="" className="size-8" />
      Download PDF
    </Button>
  );
}
