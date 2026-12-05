import { useMatch } from 'react-router';
import plusIcon from '../../../assets/incident-report/plus.png';
import clockIcon from '../../../assets/incident-report/clock.png';
import { ROUTES } from '../../../routes';
import { reportStepPath } from '../steps';
import { ReportTab } from './ReportTab';
import { useWithBase } from '../../../lib/routeBase';

/** New Report / Track Status header. The current tab has no action (flow doc, screens 7-13). */
export function ReportTabs() {
  const withBase = useWithBase();
  const onTrackStatus = useMatch(withBase(ROUTES.trackStatus)) !== null;

  return (
    <nav aria-label="Incident report" className="flex h-15.25 items-center gap-18.5 border-b border-navy/50 pl-20">
      <ReportTab to={withBase(reportStepPath('1'))} current={!onTrackStatus} icon={plusIcon} iconClass="size-15" gapClass="gap-2.75">
        New Report
      </ReportTab>
      <ReportTab to={withBase(ROUTES.trackStatus)} current={onTrackStatus} icon={clockIcon} iconClass="size-8.75" gapClass="gap-5.25">
        Track Status
      </ReportTab>
    </nav>
  );
}

