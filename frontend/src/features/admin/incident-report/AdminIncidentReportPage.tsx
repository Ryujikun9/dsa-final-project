import { useSearchParams } from 'react-router';
import { ADMIN_INCIDENT_TICKETS, INCIDENT_REPORT_DETAILS } from '../../../data/admin/incidentReports';
import { INCIDENT_TICKETS } from '../../../data/tickets';
import { REPORT_PARAM } from '../../../routes';
import { TrackStatusPage } from '../../incident-report/TrackStatusPage';
import { ReportReviewModal } from './components/ReportReviewModal';
import { ViewReportButton } from './components/ViewReportButton';

/** Admin tickets (from the dashboard Incidents) first, then the public Track Status tickets. */
const TICKETS = [...ADMIN_INCIDENT_TICKETS, ...INCIDENT_TICKETS];

/**
 * Admin Incident Report (Figma 1503:9189), the same in the during- and after-typhoon views:
 * the Track Status ticket list without the New Report / Track Status tabs, with View Report on
 * each card. View Report opens the scrollable report panel (Figma 1571:11723) as an overlay.
 * The open report lives in ?report=<ticket id>, so the dashboard Incidents can link straight to it.
 */
export function AdminIncidentReportPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const openId = searchParams.get(REPORT_PARAM);
  const ticket = TICKETS.find((item) => item.id === openId);
  const detail = openId ? INCIDENT_REPORT_DETAILS[openId] : undefined;

  const open = (id: string) => setSearchParams({ [REPORT_PARAM]: id });
  const close = () => setSearchParams({}, { replace: true });

  return (
    <div className="pt-15.5 pb-13.25">
      <TrackStatusPage
        tickets={TICKETS}
        renderAction={(item) => (INCIDENT_REPORT_DETAILS[item.id] ? <ViewReportButton onClick={() => open(item.id)} /> : null)}
      />
      {ticket && detail && <ReportReviewModal ticket={ticket} detail={detail} onClose={close} />}
    </div>
  );
}
