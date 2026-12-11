import { useId, useState } from 'react';
import { ExitTab } from '../../../components/ExitTab';
import { Modal } from '../../../components/Modal';
import { OFFICIAL_HAZARD_MAPS, type OfficialHazardMapMeta } from '../../../data/barangayMap';

interface DefaultHazardMapsModalProps {
  onExit: () => void;
  initialMapId?: OfficialHazardMapMeta['id'];
}

/**
 * Displays the 3 official Municipality of Bacacay (Barangay 1) default hazard maps:
 * Flood Susceptibility, Lahar Susceptibility, and Storm Surge.
 */
export function DefaultHazardMapsModal({ onExit, initialMapId = 'flood' }: DefaultHazardMapsModalProps) {
  const titleId = useId();
  const [activeId, setActiveId] = useState<OfficialHazardMapMeta['id']>(initialMapId);
  const activeMap = OFFICIAL_HAZARD_MAPS.find((m) => m.id === activeId) ?? OFFICIAL_HAZARD_MAPS[0];

  return (
    <Modal onClose={onExit} labelledBy={titleId} blurBackdrop={false}>
      <div className="relative my-6 mr-exit-tab">
        <section className="flex h-modal-h w-modal flex-col overflow-hidden rounded-modal bg-paper shadow-modal">
          <header className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-navy px-10 py-4">
            <div>
              <h2 id={titleId} className="font-display text-2xl font-extrabold tracking-heading text-navy uppercase">
                {activeMap.title}
              </h2>
              <p className="text-xs font-medium text-muted">
                {activeMap.subtitle} · Published {activeMap.date} · Source: {activeMap.source}
              </p>
            </div>
            <div role="tablist" aria-label="Default hazard maps" className="flex items-center gap-1.5 rounded-xl bg-surface p-1">
              {OFFICIAL_HAZARD_MAPS.map((map) => {
                const selected = map.id === activeId;
                const shortLabel =
                  map.id === 'flood' ? 'Flood Map' : map.id === 'lahar' ? 'Lahar Map' : 'Storm Surge Map';
                return (
                  <button
                    key={map.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveId(map.id)}
                    className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      selected ? 'bg-navy text-white shadow-sm' : 'text-ink-soft hover:bg-white/70'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
          </header>

          <div className="flex min-h-0 flex-1 flex-col gap-3 p-6">
            <div className="min-h-0 flex-1 overflow-hidden rounded-xl border border-black/10 bg-white p-2">
              <img
                src={activeMap.image}
                alt={activeMap.title}
                className="size-full object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white px-4 py-2.5 shadow-soft">
              <div className="flex flex-wrap items-center gap-4">
                <span className="text-xs font-bold tracking-wide text-navy uppercase">Legend:</span>
                {activeMap.legend.map((entry) => (
                  <span key={entry.label} className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-soft">
                    <span aria-hidden className={`size-3 rounded-xs border border-black/15 ${entry.swatchClass}`} />
                    {entry.label}
                  </span>
                ))}
              </div>
              <span className="text-xs text-muted">{activeMap.publishedBy}</span>
            </div>
          </div>
        </section>
        <ExitTab onExit={onExit} className="absolute top-18.25 left-full" />
      </div>
    </Modal>
  );
}
