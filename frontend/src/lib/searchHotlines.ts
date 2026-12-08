import { HOTLINE_AGENCIES, HOTLINES } from '../data/hotlines';
import type { HotlineEntry } from '../types/dashboard';

export interface HotlineMatch {
  hotline: HotlineEntry;
  /** Category the hotline belongs to, e.g. "Police". */
  agencyLabel: string;
}

/** Lower-case and drop spaces and punctuation, so "0998 598" finds "0998-598-5935". */
const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Every hotline whose name, category or number contains the query. Searches all five categories. */
export function searchHotlines(query: string): HotlineMatch[] {
  const needle = normalize(query);
  if (needle === '') return [];

  const matches: HotlineMatch[] = [];
  for (const { key, label } of HOTLINE_AGENCIES) {
    for (const hotline of HOTLINES[key]) {
      if ([hotline.name, label, hotline.number].some((field) => normalize(field).includes(needle))) {
        matches.push({ hotline, agencyLabel: label });
      }
    }
  }
  return matches;
}
