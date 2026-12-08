import downloadIcon from '../../../../assets/dashboard/download.png';

interface MobileDownloadMapButtonProps {
  /** card = small button in the dashboard card; wide = full-width button on the map screen. */
  variant?: 'card' | 'wide';
}

const VARIANT = {
  card: 'right-3.25 bottom-4 h-7.5 w-34.25 gap-2 pl-3.25 text-xs',
  wide: 'inset-x-9.25 bottom-5.75 h-10 justify-center gap-3 text-sm',
} as const;

/** Download Map button (Figma Button / Download Map), with the desktop download icon. */
export function MobileDownloadMapButton({ variant = 'card' }: MobileDownloadMapButtonProps) {
  const handleClick = () => {
    // TODO(unconnected): Download Map has no prototype action yet.
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`absolute z-500 flex cursor-pointer items-center rounded-card bg-primary font-extrabold text-white shadow-raised hover:brightness-110 ${VARIANT[variant]}`}
    >
      <img src={downloadIcon} alt="" className="h-3.75 w-4 object-contain" />
      Download Map
    </button>
  );
}
