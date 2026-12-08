import { Card } from '../../../components/Card';
import { HotlineRow } from '../../../components/HotlineRow';
import { useHotlineRows } from '../../hotlines/useHotlines';
import { DisasterHotlineTabs } from './DisasterHotlineTabs';

export function HotlinesPanel() {
  const barangayHotlines = useHotlineRows('barangay');
  return (
    <Card title="Emergency Hotlines" className="h-panel" bodyClassName="flex flex-col px-6 pt-4">
      <h3 className="text-lg leading-5.5 font-semibold text-ink">Barangay Hotlines</h3>
      <ul className="mt-1 flex flex-col gap-1.25">
        {barangayHotlines.map((hotline) => (
          <li key={hotline.id}>
            <HotlineRow hotline={hotline} tone="navy" />
          </li>
        ))}
      </ul>
      <h3 className="mt-2.5 text-lg leading-5.5 font-semibold text-ink">Disaster Hotlines</h3>
      <div className="mt-1">
        <DisasterHotlineTabs />
      </div>
    </Card>
  );
}
