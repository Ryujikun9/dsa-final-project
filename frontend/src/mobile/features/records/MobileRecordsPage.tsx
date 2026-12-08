import { useState } from 'react';
import arrowDownIcon from '../../../assets/records/arrow-down.svg';
import searchIcon from '../../../assets/records/search.svg';
import { TYPHOON_RECORDS } from '../../../data/records';
import { MobileTyphoonDetailPopup } from './components/MobileTyphoonDetailPopup';
import { MobileTyphoonRecordItem } from './components/MobileTyphoonRecordItem';

/** Historical Records on mobile: the typhoon list; tapping one opens its details in a popup. */
export function MobileRecordsPage() {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = TYPHOON_RECORDS.find((record) => record.id === openId) ?? null;

  const handleYears = () => {
    // TODO(unconnected): All years has no prototype action, same as desktop.
  };

  return (
    <div className="flex flex-1 flex-col px-3.5 pt-4 pb-4">
      <section aria-label="Typhoon records" className="flex flex-1 flex-col rounded-sheet bg-card px-3.5 pt-6 pb-6 shadow-raised">
        <div className="flex gap-2.5 px-2">
          {/* TODO(unconnected): Search by typhoon name has no prototype action, same as desktop. */}
          <div className="flex h-mobile-records-search flex-1 items-center gap-2.5 rounded-mobile-record bg-surface px-3 shadow-inset">
            <img src={searchIcon} alt="" className="size-4.5" />
            <span className="truncate text-xs text-black/45">Search by typhoon name...</span>
          </div>
          <button
            type="button"
            onClick={handleYears}
            aria-haspopup="listbox"
            className="flex h-mobile-records-search w-mobile-year-filter shrink-0 cursor-pointer items-center justify-between rounded-mobile-record border border-outline bg-card pr-1.5 pl-4 text-xs font-semibold text-filter-ink shadow-chip"
          >
            All years
            <img src={arrowDownIcon} alt="" className="size-4" />
          </button>
        </div>
        <ul className="mt-6 flex flex-col gap-7">
          {TYPHOON_RECORDS.map((record, index) => (
            <li key={record.id}>
              <MobileTyphoonRecordItem record={record} highlighted={index === 0} onOpen={() => setOpenId(record.id)} />
            </li>
          ))}
        </ul>
      </section>
      {open && <MobileTyphoonDetailPopup record={open} onClose={() => setOpenId(null)} />}
    </div>
  );
}
