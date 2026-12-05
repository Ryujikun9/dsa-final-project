import { useState } from 'react';
import { SearchInput } from '../../components/SearchInput';
import { TYPHOON_RECORDS } from '../../data/records';
import { TyphoonDetailPanel } from './components/TyphoonDetailPanel';
import { TyphoonRecordItem } from './components/TyphoonRecordItem';
import { YearFilter } from './components/YearFilter';

/** Historical Records (flow screen 6). Picking a typhoon updates the summary panel; there is no detail screen. */
export function RecordsPage() {
  const [selectedId, setSelectedId] = useState(TYPHOON_RECORDS[0].id);
  const selected = TYPHOON_RECORDS.find((record) => record.id === selectedId) ?? TYPHOON_RECORDS[0];

  const handleSearch = () => {
    // TODO(unconnected): Search by typhoon name has no prototype action (flow doc, screen 6).
  };

  return (
    <div className="flex gap-4.5 pt-17.25 pr-22.25 pb-17 pl-25.5">
      <section
        aria-label="Typhoon records"
        className="flex h-records-h shrink-0 grow-650 basis-records-list flex-col rounded-sheet bg-card px-8.25 pt-8.25 shadow-raised"
      >
        <div className="flex gap-2">
          <SearchInput variant="inset" placeholder="Search by typhoon name..." label="Search by typhoon name" onSearch={handleSearch} />
          <YearFilter />
        </div>
        <ul className="mt-11.5 flex flex-col gap-8.25 px-2.5">
          {TYPHOON_RECORDS.map((record) => (
            <li key={record.id}>
              <TyphoonRecordItem
                record={record}
                selected={record.id === selected.id}
                onSelect={() => setSelectedId(record.id)}
              />
            </li>
          ))}
        </ul>
      </section>
      <TyphoonDetailPanel record={selected} />
    </div>
  );
}
