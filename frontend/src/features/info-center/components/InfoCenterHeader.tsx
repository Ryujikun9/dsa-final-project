/**
 * Information Center page header (Figma header 2251:7144): title and subtitle. Overview and the
 * Disaster Guidelines pages are reached from the "Information Center ⌄" menu in the top nav.
 */
export function InfoCenterHeader() {
  return (
    <header className="relative z-20 flex h-info-header shrink-0 items-center bg-white pr-5.25 pl-8 shadow-header">
      <div>
        <h1 className="font-heading text-2xl leading-8 font-semibold text-ink uppercase">Information Center</h1>
        <p className="font-heading text-label leading-5 text-page-subtitle">
          Barangay 1, Bacacay City Disaster Risk Reduction &amp; Management
        </p>
      </div>
    </header>
  );
}
