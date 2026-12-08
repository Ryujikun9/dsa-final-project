import { Modal } from '../../../components/Modal';
import { EDUCATIONAL_FACT_CARE } from '../../../data/informationCenter';
import type { AwarenessFact } from '../../../types/infoCenter';
import { FactPanel } from './FactPanel';
import { InfoPanel } from './InfoPanel';

interface FactPanelModalProps {
  fact: AwarenessFact;
  /** 1-based position of the fact in the carousel; shown as "Educational Facts N". */
  number: number;
  onClose: () => void;
}

const TITLE_ID = 'educational-fact-title';

/** Educational Facts pop-up opened from a Disaster Awareness carousel slide. */
export function FactPanelModal({ fact, number, onClose }: FactPanelModalProps) {
  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} tinted closeOnBackdrop contained>
      {(close) => (
        <InfoPanel titleId={TITLE_ID} title={`Educational Facts ${number}`} onClose={close}>
          <FactPanel care={EDUCATIONAL_FACT_CARE} image={fact.panelImage} />
        </InfoPanel>
      )}
    </Modal>
  );
}
