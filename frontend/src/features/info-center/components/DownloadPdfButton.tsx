import downloadIcon from '../../../assets/info-center/download.svg';
import { Button } from '../../../components/Button';

interface DownloadPdfButtonProps {
  guideTitle: string;
}

export function DownloadPdfButton({ guideTitle }: DownloadPdfButtonProps) {
  const handleClick = () => {
    // TODO(unconnected): Download PDF has no prototype action; no file is generated yet.
  };

  return (
    <Button size="wide" onClick={handleClick} aria-label={`Download ${guideTitle} as PDF`}>
      <img src={downloadIcon} alt="" className="size-8" />
      Download PDF
    </Button>
  );
}
