import { useState } from 'react';
import type { Shortfall } from '../../../data/mayor/dashboard';
import { CategoryTag, PillButton, ProgressBar, SectionCard, SectionHeader, StatusPill } from './ui';
import { formatNumber } from '../format';

type ChipKey = 'all' | 'food' | 'beverages' | 'medicine' | 'equipment' | 'others';

/** Filter chips in design order (Figma 284:2849). */
const CHIPS: readonly { key: ChipKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'food', label: 'Food' },
  { key: 'beverages', label: 'Beverages' },
  { key: 'medicine', label: 'Medicine' },
  { key: 'equipment', label: 'Equipment' },
  { key: 'others', label: 'Others' },
];

/** Rows shown before "Show all"; the design lists eight. */
const PREVIEW_ROWS = 8;

const FILL = { 'no-stock': 'bg-mayor-critical', 'low-stock': 'bg-mayor-warning', 'in-stock': 'bg-mayor-covered' } as const;

/** Column widths shared by the header and the rows (Figma 284:2864). */
const COLS = 'grid grid-cols-[220px_120px_90px_110px_130px_110px_1fr] items-center gap-4';

function coverageLabel(row: Shortfall): string {
  if (row.coverage >= 100) return `${row.coverage}% · covered`;
  if (row.onHand > 0 && row.coverage < 1) return '<1% of need';
  return `${row.coverage}% of need`;
}

interface ShortfallsCardProps {
  rows: readonly Shortfall[];
  totalEvacuees: number;
  onRequestRestock: () => void;
  onDispatch: (row: Shortfall) => void;
  onDetails: (row: Shortfall) => void;
}

/** "What's lacking in the inventory" (Figma 284:2842): on hand vs. the 3-day need, most critical first. */
export function ShortfallsCard({ rows, totalEvacuees, onRequestRestock, onDispatch, onDetails }: ShortfallsCardProps) {
  const [chip, setChip] = useState<ChipKey>('all');
  const [showAll, setShowAll] = useState(false);
  const filtered =
    chip === 'all'
      ? rows
      : chip === 'others'
        ? rows.filter((row) => row.group === 'shelter' || row.group === 'clothing' || row.group === 'hygiene')
        : rows.filter((row) => row.group === chip);
  const visible = showAll ? filtered : filtered.slice(0, PREVIEW_ROWS);

  return (
    <SectionCard label="What's lacking in the inventory">
      <SectionHeader
        title="What's lacking in the inventory"
        subtitle={`On hand vs. the 3-day need for ${formatNumber(totalEvacuees)} evacuees · most critical first`}
        action={<PillButton onClick={onRequestRestock}>Request restock</PillButton>}
      />

      <div role="group" aria-label="Filter by category" className="flex gap-2">
        {CHIPS.map((entry) => (
          <button
            key={entry.key}
            type="button"
            aria-pressed={chip === entry.key}
            onClick={() => setChip(entry.key)}
            className={`cursor-pointer rounded-tab px-4 py-1.25 font-heading text-label font-medium text-white transition-colors ${
              chip === entry.key ? 'bg-primary' : 'bg-mayor-chip hover:bg-navy'
            }`}
          >
            {entry.label}
          </button>
        ))}
      </div>

      <div className={`${COLS} px-6 font-heading text-label font-semibold text-mayor-title`} aria-hidden>
        <span>ITEM</span>
        <span>CATEGORY</span>
        <span>ON HAND</span>
        <span>NEEDED</span>
        <span>COVERAGE</span>
        <span>STATUS</span>
      </div>

      {visible.length === 0 ? (
        <p className="px-6 py-4 type-body text-muted">No items in this category yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((row) => {
            const lacking = row.level !== 'in-stock';
            return (
              <li
                key={row.id ?? row.sku}
                className={`${COLS} rounded-card border border-surface bg-white px-6 py-4 drop-shadow-[0_4px_2px_rgb(0_0_0/0.25)]`}
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="truncate font-heading text-card-title font-normal text-navy">{row.name}</p>
                  <p className="truncate font-heading text-label font-normal text-mayor-meta">{row.sku}</p>
                </div>
                <div>
                  <CategoryTag>{row.groupLabel}</CategoryTag>
                </div>
                <p className="flex items-baseline gap-1 whitespace-nowrap">
                  <span className="font-heading text-card-title font-bold text-ink tabular-nums">{formatNumber(row.onHand)}</span>
                  <span className="font-heading text-label font-normal text-mayor-meta">{row.unit}</span>
                </p>
                <p className="flex items-baseline gap-1 whitespace-nowrap">
                  <span className="font-heading text-card-title font-bold text-ink tabular-nums">{formatNumber(row.needed)}</span>
                  <span className="font-heading text-label font-normal text-mayor-meta">needed</span>
                </p>
                <div className="flex flex-col gap-1.5">
                  <ProgressBar percent={row.coverage} fill={FILL[row.level]} label={`${row.name} coverage`} stub />
                  <p className="font-heading text-caption font-semibold whitespace-nowrap text-muted">{coverageLabel(row)}</p>
                </div>
                <div>
                  <StatusPill tone={row.level} />
                </div>
                <div className="flex justify-end">
                  {lacking ? (
                    <PillButton onClick={() => onDispatch(row)}>Dispatch</PillButton>
                  ) : (
                    <PillButton onClick={() => onDetails(row)}>Details</PillButton>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {filtered.length > PREVIEW_ROWS && (
        <button
          type="button"
          onClick={() => setShowAll((value) => !value)}
          className="cursor-pointer self-center font-heading text-subtitle font-semibold text-primary hover:underline"
        >
          {showAll ? 'Show fewer' : `Show all ${filtered.length} items`}
        </button>
      )}
    </SectionCard>
  );
}
