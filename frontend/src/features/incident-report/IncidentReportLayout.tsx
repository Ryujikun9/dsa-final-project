import { Outlet } from 'react-router';
import { ReportTabs } from './components/ReportTabs';

/** Shared frame for the report form and Track Status: header tabs, then the current view. */
export function IncidentReportLayout() {
  return (
    <div className="pt-19.5 pb-13.25">
      <ReportTabs />
      <div className="mt-10.75">
        <Outlet />
      </div>
    </div>
  );
}
