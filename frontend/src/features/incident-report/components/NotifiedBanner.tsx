import checkIcon from '../../../assets/incident-report/notified.png';

/** Green confirmation shown once the reporter answers YES to Authorities Notified. */
export function NotifiedBanner() {
  return (
    <p className="flex h-12.75 items-center gap-2.75 rounded-card bg-notified pl-7 text-label font-bold text-navy shadow-inset-sm">
      <img src={checkIcon} alt="" className="size-5" />
      Authority notified — proceeding with Incident Details and Hazards
    </p>
  );
}
