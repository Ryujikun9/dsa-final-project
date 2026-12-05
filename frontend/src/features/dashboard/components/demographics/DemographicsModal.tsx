import { useId } from 'react';
import { useSearchParams } from 'react-router';
import { ExitTab } from '../../../../components/ExitTab';
import { Modal } from '../../../../components/Modal';
import { DEMOGRAPHIC_VIEWS, isDemographicKey } from '../../../../data/demographics';
import type { DemographicKey } from '../../../../types/dashboard';
import { DemographicsPanel } from './DemographicsPanel';
import { DemographicTab } from './DemographicTab';

interface DemographicsModalProps {
  onExit: () => void;
}

/**
 * Main Dashboard - Demographics (Figma 835:19826). The selected tab lives in ?view= so each
 * dashboard card opens its own tab; switching tabs replaces the history entry (local state).
 */
export function DemographicsModal({ onExit }: DemographicsModalProps) {
  const titleId = useId();
  const [params, setParams] = useSearchParams();
  const raw = params.get('view');
  const activeKey: DemographicKey = isDemographicKey(raw) ? raw : 'population';
  const view = DEMOGRAPHIC_VIEWS.find((item) => item.key === activeKey) ?? DEMOGRAPHIC_VIEWS[0];

  const select = (key: DemographicKey) => setParams({ view: key }, { replace: true });

  return (
    <Modal onClose={onExit} labelledBy={titleId}>
      <div className="relative my-6 mr-exit-tab">
        <section className="flex h-modal-h w-modal flex-col rounded-modal bg-white px-18 pt-15 pb-12.25 shadow-sheet">
          <h2 id={titleId} className="sr-only">
            Demographics
          </h2>
          <div role="tablist" aria-label="Demographic group" className="flex gap-3.75">
            {DEMOGRAPHIC_VIEWS.map((item) => (
              <DemographicTab key={item.key} view={item} active={item.key === activeKey} onSelect={() => select(item.key)} />
            ))}
          </div>
          <div className="mt-9.25 flex min-h-0 flex-1">
            <DemographicsPanel view={view} />
          </div>
        </section>
        <ExitTab onExit={onExit} className="absolute top-7 left-full" />
      </div>
    </Modal>
  );
}
