import { FilterDropdown } from '../../../components/FilterDropdown';

/** "All years" dropdown trigger. */
export function YearFilter() {
  const handleOpen = () => {
    // TODO(unconnected): All years has no prototype action (flow doc, screen 6).
  };

  return <FilterDropdown label="All years" onOpen={handleOpen} />;
}
