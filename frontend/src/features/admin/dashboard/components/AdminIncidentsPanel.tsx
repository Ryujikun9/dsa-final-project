import { useState } from 'react';
import { Card } from '../../../../components/Card';
import { RECENT_INCIDENTS } from '../../../../data/admin/dashboard';
import { AdminIncidentCard, type IncidentCardMode } from './AdminIncidentCard';

/**
 * Latest incident reports (Figma: INCIDENTS, 895:6795). Hovering a card expands it; clicking pins it open
 * (click again to close). While one is open, the others shrink to colored bars. Local UI state only.
 */
export function AdminIncidentsPanel() {
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const openId = hoveredId ?? pinnedId;

  const modeOf = (id: string): IncidentCardMode => {
    if (openId === null) return 'default';
    return id === openId ? 'expanded' : 'collapsed';
  };

  const toggle = (id: string) => {
    const closing = pinnedId === id;
    setPinnedId(closing ? null : id);
    // After closing, stay closed until the pointer moves to another card.
    if (closing) setHoveredId(null);
  };

  return (
    <Card title="Incidents" variant="admin" className="h-full bg-card" bodyClassName="px-7.75 pt-7.25">
      <ul
        className={`flex flex-col ${openId === null ? 'gap-3.25' : 'gap-2'}`}
        onMouseLeave={() => setHoveredId(null)}
      >
        {RECENT_INCIDENTS.map((incident) => (
          <li key={incident.id}>
            <AdminIncidentCard
              incident={incident}
              mode={modeOf(incident.id)}
              onToggle={() => toggle(incident.id)}
              onHover={() => setHoveredId(incident.id)}
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}
