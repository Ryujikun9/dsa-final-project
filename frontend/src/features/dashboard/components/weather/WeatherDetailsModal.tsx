import { useId } from 'react';
import { ExitTab } from '../../../../components/ExitTab';
import { Modal } from '../../../../components/Modal';
import { CURRENT_CONDITIONS } from '../../../../data/forecast';
import { CurrentConditionsPanel } from './CurrentConditionsPanel';
import { ForecastPanel } from './ForecastPanel';

interface WeatherDetailsModalProps {
  onExit: () => void;
}

/** Main Dashboard - During Typhoon (Figma 413:911): weather details over the blurred dashboard. */
export function WeatherDetailsModal({ onExit }: WeatherDetailsModalProps) {
  const titleId = useId();
  return (
    <Modal onClose={onExit} labelledBy={titleId}>
      <div className="relative my-6 mr-exit-tab">
        <div className="flex h-modal-h w-modal overflow-hidden rounded-modal bg-paper shadow-modal">
          <CurrentConditionsPanel conditions={CURRENT_CONDITIONS} titleId={titleId} />
          <ForecastPanel />
        </div>
        <ExitTab onExit={onExit} className="absolute top-7 left-full" />
      </div>
    </Modal>
  );
}
