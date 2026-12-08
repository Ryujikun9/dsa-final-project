import { Link, useMatch } from 'react-router';
import plusIcon from '../../../../assets/incident-report/plus.png';
import clockIcon from '../../../../assets/incident-report/clock.png';
import { ROUTES } from '../../../../routes';
import { reportStepPath } from '../../../../features/incident-report/steps';

interface TabProps {
  to: string;
  current: boolean;
  icon: string;
  children: string;
}

function MobileReportTab({ to, current, icon, children }: TabProps) {
  return (
    <Link
      to={to}
      aria-current={current ? 'page' : undefined}
      className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-card text-xs leading-[normal] ${
        current ? 'bg-mobile-tab-active font-bold text-navy' : 'font-medium text-mobile-tab-text'
      }`}
    >
      <img src={icon} alt="" className="size-5.25" />
      {children}
    </Link>
  );
}

/** New Report / Track Status tabs under the app bar (Figma: Incident Tabs). */
export function MobileReportTabs() {
  const onTrackStatus = useMatch(ROUTES.trackStatus) !== null;

  return (
    <nav
      aria-label="Incident report"
      className="flex h-mobile-report-tabs gap-1 border-b border-mobile-tab-border bg-white px-2.25 py-1.5"
    >
      <MobileReportTab to={reportStepPath('1')} current={!onTrackStatus} icon={plusIcon}>
        New Report
      </MobileReportTab>
      <MobileReportTab to={ROUTES.trackStatus} current={onTrackStatus} icon={clockIcon}>
        Track Status
      </MobileReportTab>
    </nav>
  );
}
