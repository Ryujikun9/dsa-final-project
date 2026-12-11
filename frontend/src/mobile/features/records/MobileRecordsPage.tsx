import { useMemo, useState } from 'react';
import arrowDownIcon from '../../../assets/records/arrow-down.svg';
import searchIcon from '../../../assets/records/search.svg';
import { TYPHOON_RECORDS } from '../../../data/records';
import { MobileTyphoonDetailPopup } from './components/MobileTyphoonDetailPopup';
import { MobileTyphoonRecordItem } from './components/MobileTyphoonRecordItem';

/** Historical Records on mobile: the typhoon list; tapping one opens its details in a popup. */
export function MobileRecordsPage() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [yearOpen, setYearOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const years = useMemo(
    () => Array.from(new Set(TYPHOON_RECORDS.map((record) => Number(record.date.match(/\d{4}/)?.[0]))))
      .filter((year) => Number.isFinite(year))
      .sort((left, right) => right - left),
    [],
  );
  const filteredRecords = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return TYPHOON_RECORDS.filter((record) => {
      const year = Number(record.date.match(/\d{4}/)?.[0]);
      return (selectedYear === null || year === selectedYear)
        && (needle === '' || record.name.toLowerCase().includes(needle) || record.affectedAreas.toLowerCase().includes(needle));
    });
  }, [query, selectedYear]);
  const open = filteredRecords.find((record) => record.id === openId) ?? null;

  return (
    <div className="flex flex-1 flex-col px-3.5 pt-4 pb-4">
      <section aria-label="Typhoon records" className="flex flex-1 flex-col rounded-sheet bg-card px-3.5 pt-6 pb-6 shadow-raised">
        <div className="flex gap-2.5 px-2">
          <label className="flex h-mobile-records-search flex-1 items-center gap-2.5 rounded-mobile-record bg-surface px-3 shadow-inset">
            <img src={searchIcon} alt="" className="size-4.5" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search by typhoon name"
              placeholder="Search by typhoon name..."
              className="min-w-0 flex-1 bg-transparent text-xs text-ink outline-none placeholder:text-black/45"
            />
          </label>
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setYearOpen((current) => !current)}
              aria-haspopup="listbox"
              aria-expanded={yearOpen}
              className="flex h-mobile-records-search w-mobile-year-filter shrink-0 cursor-pointer items-center justify-between rounded-mobile-record border border-outline bg-card pr-1.5 pl-4 text-xs font-semibold text-filter-ink shadow-chip"
            >
              {selectedYear ?? 'All years'}
              <img src={arrowDownIcon} alt="" className="size-4" />
            </button>
            {yearOpen && (
              <div role="listbox" aria-label="Filter by year" className="absolute top-full right-0 z-50 mt-1 w-28 overflow-hidden rounded-card border border-outline bg-card py-1 shadow-raised">
                <button type="button" role="option" aria-selected={selectedYear === null} onClick={() => { setSelectedYear(null); setYearOpen(false); }} className="h-9 w-full px-3 text-left text-xs font-semibold hover:bg-surface">
                  All years
                </button>
                {years.map((year) => (
                  <button key={year} type="button" role="option" aria-selected={selectedYear === year} onClick={() => { setSelectedYear(year); setYearOpen(false); }} className="h-9 w-full px-3 text-left text-xs font-semibold hover:bg-surface">
                    {year}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <ul className="mt-6 flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto pb-4">
          {filteredRecords.map((record, index) => (
            <li key={record.id}>
              <MobileTyphoonRecordItem record={record} highlighted={index === 0} onOpen={() => setOpenId(record.id)} />
            </li>
          ))}
          {filteredRecords.length === 0 && (
            <li className="py-12 text-center text-xs font-semibold text-placeholder">No matching historical records</li>
          )}
        </ul>
      </section>
      {open && <MobileTyphoonDetailPopup record={open} onClose={() => setOpenId(null)} />}
    </div>
  );
}
