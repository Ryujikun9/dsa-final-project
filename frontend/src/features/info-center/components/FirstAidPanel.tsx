import firstAidIcon from '../../../assets/info-center/first-aid.svg';
import { Card } from '../../../components/Card';
import { useApi } from '../../../lib/useApi';
import { INFO_CENTER_API } from '../../../services/infoCenterApi';
import type { FirstAidContent } from '../../../types/infoCenter';
import { FirstAidButton } from './FirstAidButton';
import { LoadStatus } from './LoadStatus';

/** First Aid Procedures card. The list comes from the backend; each button opens its procedure page. */
export function FirstAidPanel() {
  const { data: procedures, error } = useApi<FirstAidContent[]>(INFO_CENTER_API.firstAid);

  return (
    <Card
      title="First Aid Procedures"
      variant="info"
      icon={<img src={firstAidIcon} alt="" className="h-5.5 w-6.25" />}
      className="h-first-aid"
      bodyClassName="pt-5 pr-6.75 pl-7.75"
    >
      {procedures ? (
        <ul className="flex flex-col gap-5">
          {procedures.map((procedure) => (
            <li key={procedure.slug}>
              <FirstAidButton procedure={procedure} />
            </li>
          ))}
        </ul>
      ) : (
        <LoadStatus what="first aid procedures" error={error} />
      )}
    </Card>
  );
}
