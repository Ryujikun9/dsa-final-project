import incidentIcon from '../../../../assets/sidebar/incident-report.png';

/** Floating "Submit an Incident Report" button (Figma Extended FAB 1710:14924), with the sidebar icon. */
export function SubmitIncidentFab() {
  const handleClick = () => {
    // TODO(unconnected): "Submit an Incident Report" has no prototype action. Use the menu's Incident Report.
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="fixed right-4 bottom-4 z-30 flex h-mobile-fab cursor-pointer items-center gap-3 rounded-mobile-fab bg-navy pr-5 pl-4 text-sm font-bold text-white shadow-mobile-fab hover:brightness-125"
    >
      <img src={incidentIcon} alt="" className="size-6 object-contain" />
      Submit an Incident Report
    </button>
  );
}
