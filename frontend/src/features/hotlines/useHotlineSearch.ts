import { useEffect, useState } from 'react';
import { HOTLINE_AGENCIES } from '../../data/hotlines';
import type { HotlineMatch } from '../../lib/searchHotlines';
import { searchHotlinesApi } from '../../services/drrmApi';
import { toHotlineEntry } from './useHotlines';

/**
 * Search box state for the Hotlines pages (desktop and mobile).
 * `results` is null while the box is empty (show the normal tab list). The search clears when another tab is chosen.
 * The search itself runs in the Java backend.
 */
export function useHotlineSearch(agency: string | undefined) {
  const [query, setQuery] = useState('');
  const [seenAgency, setSeenAgency] = useState(agency);
  if (agency !== seenAgency) {
    setSeenAgency(agency);
    setQuery('');
  }

  const trimmed = query.trim();
  const [found, setFound] = useState<HotlineMatch[]>([]);

  useEffect(() => {
    if (trimmed === '') return;
    let cancelled = false;
    searchHotlinesApi(trimmed)
      .then((rows) => {
        if (cancelled) return;
        setFound(
          rows.map((dto) => ({
            hotline: toHotlineEntry(dto),
            agencyLabel: HOTLINE_AGENCIES.find((item) => item.key === dto.agency)?.label ?? dto.agency,
          })),
        );
      })
      .catch(() => {
        if (!cancelled) setFound([]);
      });
    return () => {
      cancelled = true;
    };
  }, [trimmed]);

  const results: HotlineMatch[] | null = trimmed === '' ? null : found;
  return { query, setQuery, results };
}