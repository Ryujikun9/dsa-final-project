import searchIcon from '../../../../assets/records/search.svg';
import {
  DATE_FILTERS,
  PRIORITY_FILTERS,
  STATUS_FILTERS,
  type DateFilter,
  type PriorityFilter,
  type StatusFilter,
} from '../../../../data/admin/incidentReports';
import { FilterSelect } from './FilterSelect';

export interface ReportFilters {
  search: string;
  status: StatusFilter;
  priority: PriorityFilter;
  date: DateFilter;
}

interface ReportFilterBarProps {
  filters: ReportFilters;
  onChange: (filters: ReportFilters) => void;
}

/** Search box and Status / Priority / Date dropdowns above the admin ticket list (Figma 1503:9189). */
export function ReportFilterBar({ filters, onChange }: ReportFilterBarProps) {
  const set = <K extends keyof ReportFilters>(key: K, value: ReportFilters[K]) => onChange({ ...filters, [key]: value });

  return (
<<<<<<< HEAD
    <div className="mt-3 flex h-26 items-center gap-2 rounded-search bg-card px-5.75 shadow-raised">
      <label className="flex h-14.75 min-w-97 flex-1 items-center gap-2 rounded-search border border-filter-border pl-3 focus-within:border-primary">
=======
    <div className="mt-3 flex h-26 items-center gap-2 rounded-search bg-card pl-5.75 shadow-raised">
      <label className="flex h-14.75 w-97 items-center gap-2 rounded-search border border-filter-border pl-3 focus-within:border-primary">
>>>>>>> 583ce21 (Admin Incident Report filter bar: search icon in the search box)
        <img src={searchIcon} alt="" className="h-5 w-4.75 shrink-0 opacity-50" />
        <input
          type="search"
          value={filters.search}
          onChange={(event) => set('search', event.target.value)}
          placeholder="Search Ticket ID (e.g. BRGY-2026-087) or Purok"
          aria-label="Search Ticket ID or Purok"
          className="h-full min-w-0 flex-1 bg-transparent pr-2 text-sm text-ink-soft outline-none placeholder:text-filter-border"
        />
      </label>
      <FilterSelect label="Status" options={STATUS_FILTERS} value={filters.status} onChange={(value) => set('status', value)} />
      <FilterSelect label="Priority" options={PRIORITY_FILTERS} value={filters.priority} onChange={(value) => set('priority', value)} />
      <FilterSelect label="Date & time" options={DATE_FILTERS} value={filters.date} onChange={(value) => set('date', value)} alignEnd />
    </div>
  );
}
