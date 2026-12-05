import downloadIcon from '../../../assets/dashboard/download.png';
import type { MapSize } from '../../../types/dashboard';
import { MAP_SIZES } from './mapSizes';

interface DownloadMapButtonProps {
  size: MapSize;
}

export function DownloadMapButton({ size }: DownloadMapButtonProps) {
  const classes = MAP_SIZES[size];
  const handleClick = () => {
    // TODO(unconnected): Download Map has no prototype action yet.
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`absolute z-500 flex cursor-pointer items-center bg-primary font-extrabold text-white shadow-raised hover:brightness-110 ${classes.download}`}
    >
      <img src={downloadIcon} alt="" className={classes.downloadIcon} />
      Download Map
    </button>
  );
}
