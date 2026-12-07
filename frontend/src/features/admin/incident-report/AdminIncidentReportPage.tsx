import { useState } from 'react';
import { INCIDENT_REPORT_DETAILS } from '../../../data/admin/incidentReports';
import { INCIDENT_TICKETS } from '../../../data/tickets';
import { TrackStatusPage } from '../../incident-report/TrackStatusPage';
import { ReportReviewModal } from './components/ReportReviewModal';
import { ViewReportButton } from './components/ViewReportButton';

/**
 * Admin Incident Report (Figma 1503:9189), the same in the during- and after-typhoon views:
 * the Track Status ticket list without the New Report / Track Status tabs, with View Report on
 * each card. View Report opens the scrollable report panel (Figma 1571:11723) as an overlay.
 */
export function AdminIncidentReportPage() {
  const [openId, setOpenId] = useState<string | null>(null);
  const ticket = INCIDENT_TICKETS.find((item) => item.id === openId);
  const detail = openId ? INCIDENT_REPORT_DETAILS[openId] : undefined;

  return (
    <div className="pt-15.5 pb-13.25">
      <TrackStatusPage
        renderAction={(item) =>
          INCIDENT_REPORT_DETAILS[item.id] ? <ViewReportButton onClick={() => setOpenId(item.id)} /> : null
        }
      />
      {ticket && detail && <ReportReviewModal ticket={ticket} detail={detail} onClose={() => setOpenId(null)} />}
    </div>
  );
}
