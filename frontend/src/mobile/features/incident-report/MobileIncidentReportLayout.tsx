import { Outlet } from 'react-router';
import { MobileReportTabs } from './components/MobileReportTabs';

/** Shared frame for the mobile report form and Track Status: tabs bar, then the current view. */
export function MobileIncidentReportLayout() {
  return (
    <div className="flex flex-1 flex-col">
      <MobileReportTabs />
      <div className="flex flex-1 flex-col gap-3 px-6.5 pt-3 pb-5">
        <Outlet />
      </div>
    </div>
  );
}
