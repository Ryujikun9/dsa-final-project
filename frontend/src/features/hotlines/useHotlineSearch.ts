import { useMemo, useState } from 'react';
import { searchHotlines, type HotlineMatch } from '../../lib/searchHotlines';

/**
 * Search box state for the Hotlines pages (desktop and mobile).
 * `results` is null while the box is empty (show the normal tab list). The search clears when another tab is chosen.
 */
export function useHotlineSearch(agency: string | undefined) {
  const [query, setQuery] = useState('');
  const [seenAgency, setSeenAgency] = useState(agency);
  if (agency !== seenAgency) {
    setSeenAgency(agency);
    setQuery('');
  }

  const trimmed = query.trim();
  const results = useMemo<HotlineMatch[] | null>(() => (trimmed === '' ? null : searchHotlines(trimmed)), [trimmed]);

  return { query, setQuery, results };
}
