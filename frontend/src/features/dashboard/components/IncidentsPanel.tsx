import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Card } from '../../../components/Card';
import { Tile } from '../../../components/Tile';
import { ROUTES } from '../../../routes';
import { getIncidentSummary } from '../../../services/api';
import type { IncidentSummary } from '../../../types/dashboard';

const DEFAULT_SUMMARIES: readonly IncidentSummary[] = [
  { id: 'FIRE', label: 'Fire Report', count: 0 },
  { id: 'CRIME', label: 'Crime Report', count: 0 },
  { id: 'MEDICAL', label: 'Medical Report', count: 0 },
  { id: 'RESCUE', label: 'Rescue Report', count: 0 },
  { id: 'UTILITY', label: 'Utility Report', count: 0 },
];

export function IncidentsPanel() {
  const navigate = useNavigate();
  const [summaries, setSummaries] = useState<readonly IncidentSummary[]>(DEFAULT_SUMMARIES);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const data = await getIncidentSummary();
        if (!active) return;
        setSummaries([
          { id: 'FIRE', label: 'Fire Report', count: data.byCategory.FIRE ?? 0 },
          { id: 'CRIME', label: 'Crime Report', count: data.byCategory.CRIME ?? 0 },
          { id: 'MEDICAL', label: 'Medical Report', count: data.byCategory.MEDICAL ?? 0 },
          { id: 'RESCUE', label: 'Rescue Report', count: data.byCategory.RESCUE ?? 0 },
          { id: 'UTILITY', label: 'Utility Report', count: data.byCategory.UTILITY ?? 0 },
        ]);
      } catch {
        // Keep zero defaults if backend is offline
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmitReport = () => {
    void navigate(ROUTES.incidentReport);
  };

  return (
    <Card title="Incidents" className="h-panel" bodyClassName="flex flex-col px-6 pt-4">
      <ul className="flex flex-col gap-2">
        {summaries.map((incident) => (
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
