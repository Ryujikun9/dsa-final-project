import { Navigate, useNavigate, useParams } from 'react-router';
import { ROUTES } from '../../routes';
import { useApi } from '../../lib/useApi';
import { ApiError } from '../../services/api';
import { INFO_CENTER_API } from '../../services/infoCenterApi';
import type { FirstAidContent } from '../../types/infoCenter';
import { FirstAidModal } from './components/FirstAidModal';
import { useWithBase } from '../../lib/routeBase';

/** /information-center/first-aid/:aid — the procedure panel over the dashboard. */
export function FirstAidRoute() {
  const { aid = '' } = useParams();
  const navigate = useNavigate();
  const withBase = useWithBase();
  const { data: content, error } = useApi<FirstAidContent>(INFO_CENTER_API.firstAidProcedure(aid));

  // Unknown procedure: back to the dashboard, as before. Other failures are reported by the dashboard's own panel.
  if (error instanceof ApiError && error.status === 404) return <Navigate to={withBase(ROUTES.infoCenter)} replace />;
  if (!content) return null;

  return <FirstAidModal key={content.slug} content={content} onClose={() => void navigate(withBase(ROUTES.infoCenter))} />;
}
