import { useState } from 'react';
import { Card } from '../../../components/Card';
import { RECENT_INCIDENTS } from '../../../data/admin/dashboard';
import { MobileAdminIncidentItem, type MobileIncidentMode } from './MobileAdminIncidentItem';

/**
 * Incidents on the mobile admin dashboard (Figma Card / Incidents 1759:12425, expanded 1753:29304).
 * Tapping a report opens it; the others shrink to coloured bars. Tap it again to close.
 */
export function MobileAdminIncidentsCard() {
  const [openId, setOpenId] = useState<string | null>(null);
  const modeOf = (id: string): MobileIncidentMode => (openId === null ? 'default' : id === openId ? 'expanded' : 'collapsed');

  return (
    <Card title="Incidents" variant="mobile" bodyClassName="px-6.5 pt-5.75 pb-6">
      <ul className={`flex flex-col ${openId === null ? 'gap-3' : 'gap-2.5'}`}>
        {RECENT_INCIDENTS.map((incident) => (
          <li key={incident.id}>
            <MobileAdminIncidentItem
              incident={incident}
              mode={modeOf(incident.id)}
              onToggle={() => setOpenId((current) => (current === incident.id ? null : incident.id))}
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}
