import { Navigate, useNavigate, useParams } from 'react-router';
import { FIRST_AID_CONTENT } from '../../../data/firstAid';
import { ROUTES } from '../../../routes';
import { MobileFirstAidPopup } from './components/MobileFirstAidPopup';

/** /information-center/first-aid/:aid on mobile: the procedure popup over the Information Center. */
export function MobileFirstAidRoute() {
  const { aid } = useParams();
  const navigate = useNavigate();
  const content = FIRST_AID_CONTENT.find((item) => item.id === aid);
  if (!content) return <Navigate to={ROUTES.infoCenter} replace />;

  return <MobileFirstAidPopup key={content.id} content={content} onClose={() => void navigate(ROUTES.infoCenter)} />;
}
