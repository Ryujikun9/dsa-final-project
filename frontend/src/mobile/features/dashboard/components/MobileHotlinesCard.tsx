import { Card } from '../../../../components/Card';
import { BARANGAY_HOTLINES } from '../../../../data/dashboard';
import { MobileDisasterHotlines } from './MobileDisasterHotlines';
import { MobileHotlineItem } from './MobileHotlineItem';

/** Emergency Hotlines card (Figma Card / Emergency Hotlines 1710:14865). */
export function MobileHotlinesCard() {
  return (
    <Card title="Emergency Hotlines" variant="mobile" bodyClassName="flex flex-col p-4">
      <h3 className="text-sm font-semibold text-ink">Barangay Hotlines</h3>
      <ul className="mt-2 flex flex-col gap-2">
        {BARANGAY_HOTLINES.map((hotline) => (
          <li key={hotline.id}>
            <MobileHotlineItem hotline={hotline} tone="dark" />
          </li>
        ))}
      </ul>
      <h3 className="mt-6 text-sm font-semibold text-ink">Disaster Hotlines</h3>
      <MobileDisasterHotlines />
    </Card>
  );
}
