import { useNavigate } from 'react-router';
import { Card } from '../../../components/Card';
import { Tile } from '../../../components/Tile';
import { INCIDENTS } from '../../../data/dashboard';
import { ROUTES } from '../../../routes';

export function IncidentsPanel() {
  const navigate = useNavigate();
  // Opens the same report form as the sidebar's Incident Report item.
  const handleSubmitReport = () => navigate(ROUTES.incidentReport);

  return (
    <Card title="Incidents" className="h-panel" bodyClassName="flex flex-col px-6 pt-4">
      <ul className="flex flex-col gap-2">
        {INCIDENTS.map((incident) => (
          <li key={incident.id}>
            <Tile className="h-tile justify-between rounded-tile pr-5 pl-4 text-incident font-bold">
              <span>{incident.label}</span>
              <span className="text-lg tabular-nums">{incident.count}</span>
            </Tile>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={handleSubmitReport}
        className="mt-4 flex h-13.75 cursor-pointer items-center justify-center rounded-tile border border-black/4 bg-navy text-lg font-bold text-white shadow-inset hover:brightness-125"
      >
        Submit an Incident Report
      </button>
    </Card>
  );
}
