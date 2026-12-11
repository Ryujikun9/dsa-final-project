import { useMemo, useState } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { SearchInput } from '../../components/SearchInput';
import { TYPHOON_RECORDS } from '../../data/records';
import { TyphoonDetailPanel } from './components/TyphoonDetailPanel';
import { TyphoonRecordItem } from './components/TyphoonRecordItem';
import { YearFilter } from './components/YearFilter';

/** Historical Records (flow screen 6). Picking a typhoon updates the summary panel; there is no detail screen. */
export function RecordsPage() {
  const [selectedId, setSelectedId] = useState(TYPHOON_RECORDS[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const years = useMemo(
    () => Array.from(new Set(TYPHOON_RECORDS.map((record) => Number(record.date.match(/\d{4}/)?.[0]))))
      .filter((year) => Number.isFinite(year))
      .sort((left, right) => right - left),
    [],
  );
  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return TYPHOON_RECORDS.filter((record) => {
      const year = Number(record.date.match(/\d{4}/)?.[0]);
      const matchesYear = selectedYear === null || year === selectedYear;
      const matchesSearch =
        query.length === 0 ||
        record.name.toLowerCase().includes(query) ||
        record.affectedAreas.toLowerCase().includes(query);
      return matchesYear && matchesSearch;
    });
  }, [searchQuery, selectedYear]);
  const selected = filteredRecords.find((record) => record.id === selectedId) ?? filteredRecords[0];

  return (
    <>
      <PageHeader
        title="HISTORICAL RECORDS"
        subtitle="Past typhoons that affected Barangay 1, Bacacay: dates, affected areas and damage."
      />
      <div className="flex gap-card-gap page-canvas">
        <section
          aria-label="Typhoon records"
          className="flex h-records-h shrink-0 grow-650 basis-records-list flex-col rounded-sheet bg-card px-8.25 pt-8.25 shadow-raised"
        >
          <div className="flex gap-2">
            <SearchInput
              variant="inset"
              placeholder="Search by typhoon name..."
              label="Search by typhoon name"
              onSearch={setSearchQuery}
            />
            <YearFilter years={years} selectedYear={selectedYear} onChange={setSelectedYear} />
          </div>
          <ul className="mt-11.5 flex min-h-0 flex-1 flex-col gap-8.25 overflow-y-auto px-2.5 pb-4">
            {filteredRecords.map((record) => (
              <li key={record.id}>
                <TyphoonRecordItem
                  record={record}
                  selected={record.id === selected.id}
                  onSelect={() => setSelectedId(record.id)}
                />
              </li>
            ))}
            {filteredRecords.length === 0 && (
              <li className="py-12 text-center text-card-title font-semibold text-placeholder">No matching historical records</li>
            )}
          </ul>
        </section>
        {selected ? <TyphoonDetailPanel record={selected} /> : (
          <section className="flex h-records-h shrink-0 grow-470 basis-records-detail items-center justify-center rounded-sheet bg-white text-card-title font-semibold text-placeholder shadow-raised">
            Select a record
          </section>
        )}
      </div>
    </>
  );
}
