import { useState } from 'react';
import { DISPATCH_TEAMS, type DispatchPriority, type EvacuationCenterRelief, type Shortfall } from '../../../data/mayor/dashboard';
import { InputField, QuantityStepper, SelectField } from './FormControls';
import { MayorModal } from './MayorModal';
import { Note, PillButton, SecondaryButton, StatusPill } from './ui';
import { formatNumber } from '../format';

export interface DispatchForm {
  row: Shortfall;
  quantity: number;
  center: EvacuationCenterRelief;
  team: string;
  priority: DispatchPriority;
  notes: string;
}

const PRIORITIES: readonly DispatchPriority[] = ['Urgent', 'High', 'Normal'];

/** Relief for one family of four: the "Suggested for this center" line (640 evacuees → 160). */
const PEOPLE_PER_PACK = 4;

interface DispatchSuppliesModalProps {
  rows: readonly Shortfall[];
  centers: readonly EvacuationCenterRelief[];
  initialRow?: Shortfall;
  initialCenter?: EvacuationCenterRelief;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: (form: DispatchForm) => void;
}

const keyOf = (row: Shortfall) => String(row.id ?? row.sku);

/** Popup / Dispatch Supplies (Figma 297:3166). */
export function DispatchSuppliesModal({ rows, centers, initialRow, initialCenter, busy, error, onClose, onConfirm }: DispatchSuppliesModalProps) {
  const [rowKey, setRowKey] = useState(() => keyOf(initialRow ?? rows[0]));
  const [centerId, setCenterId] = useState(() => (initialCenter ?? centers[0]).id);
  const [quantity, setQuantity] = useState(50);
  const [team, setTeam] = useState(DISPATCH_TEAMS[0]);
  const [priority, setPriority] = useState<DispatchPriority>('Urgent');
  const [notes, setNotes] = useState('');

  const row = rows.find((r) => keyOf(r) === rowKey) ?? rows[0];
  const center = centers.find((c) => c.id === centerId) ?? centers[0];
  const backorder = Math.max(0, quantity - row.onHand);

  return (
    <MayorModal
      title="Dispatch supplies"
      subtitle="Send items or bundles to an evacuation center"
      width="wide"
      onClose={onClose}
      footer={
        <>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PillButton disabled={busy} onClick={() => onConfirm({ row, quantity, center, team, priority, notes: notes.trim() })}>
            {busy ? 'Dispatching…' : 'Confirm dispatch'}
          </PillButton>
        </>
      }
    >
      <SelectField
        label="Item or bundle"
        value={rowKey}
        onChange={setRowKey}
        options={rows.map((r) => ({ value: keyOf(r), label: `${r.name} · ${r.sku}` }))}
      />
      <div className="flex items-center gap-2">
        <p className="font-heading text-label font-medium text-muted">
          {formatNumber(row.onHand)} {row.unit} on hand · {formatNumber(row.needed)} needed
        </p>
        <StatusPill tone={row.level} />
      </div>
      <div className="flex gap-3">
        <QuantityStepper label="Quantity" value={quantity} onChange={setQuantity} />
        <SelectField
          label="Destination"
          value={centerId}
          onChange={setCenterId}
          className="flex-1"
          options={centers.map((c) => ({ value: c.id, label: `${c.barangay} · ${c.site}` }))}
        />
      </div>
      <p className="font-heading text-caption font-medium text-mayor-served">
        Suggested for this center ({formatNumber(center.registered)} evacuees): {formatNumber(Math.ceil(center.registered / PEOPLE_PER_PACK))}{' '}
        {row.unit}
      </p>
      <div className="flex gap-3">
        <SelectField label="Team / vehicle" value={team} onChange={setTeam} className="flex-1" options={DISPATCH_TEAMS.map((t) => ({ value: t, label: t }))} />
        <fieldset className="flex min-w-0 flex-1 flex-col gap-field-label">
          <legend className="mb-field-label font-heading text-subtitle font-semibold text-ink">Priority</legend>
          <div className="flex gap-1 rounded-card bg-surface p-1">
            {PRIORITIES.map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={priority === level}
                onClick={() => setPriority(level)}
                className={`flex-1 cursor-pointer rounded-nav py-2 font-heading text-label font-semibold transition-colors ${
                  priority === level ? (level === 'Urgent' ? 'bg-mayor-critical text-white' : 'bg-navy text-white') : 'bg-white text-navy hover:bg-mayor-close'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <InputField label="Notes for the team" value={notes} onChange={setNotes} placeholder="e.g. Deliver to the school gym entrance" />
      {backorder > 0 && (
        <Note>
          {row.onHand > 0 ? `Only ${formatNumber(row.onHand)} ${row.unit} on hand.` : `No ${row.unit} on hand.`} {formatNumber(backorder)} will be queued as a
          backorder and sent once restocked.
        </Note>
      )}
      {error && <Note tone="red">{error}</Note>}
    </MayorModal>
  );
}
