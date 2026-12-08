import { CURRENT_CONDITIONS } from '../../../../data/forecast';
import { useScrollToTop } from '../../../useScrollToTop';
import { MobileForecastSection } from './MobileForecastSection';
import { MobileTodayBand } from './MobileTodayBand';

interface MobileWeatherPageProps {
  onBack: () => void;
}

/** Weather details (Figma 1710:14946), opened from the dashboard weather card. */
export function MobileWeatherPage({ onBack }: MobileWeatherPageProps) {
  useScrollToTop();
  return (
    <div className="flex flex-1 flex-col bg-paper">
      <MobileTodayBand conditions={CURRENT_CONDITIONS} onBack={onBack} />
      <MobileForecastSection />
    </div>
  );
}
