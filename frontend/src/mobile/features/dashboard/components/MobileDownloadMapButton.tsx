import downloadIcon from '../../../../assets/dashboard/download.png';

/** Download Map button on the mobile map (Figma Button / Download Map), with the desktop download icon. */
export function MobileDownloadMapButton() {
  const handleClick = () => {
    // TODO(unconnected): Download Map has no prototype action yet.
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="absolute right-3.25 bottom-4 z-500 flex h-7.5 w-34.25 cursor-pointer items-center gap-2 rounded-card bg-primary pl-3.25 text-xs font-extrabold text-white shadow-raised hover:brightness-110"
    >
      <img src={downloadIcon} alt="" className="h-3.75 w-4 object-contain" />
      Download Map
    </button>
  );
}
