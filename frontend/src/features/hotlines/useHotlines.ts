import { useEffect, useState } from 'react';
import { HOTLINES, isHotlineAgency } from '../../data/hotlines';
import { fetchHotlines, type HotlineDto } from '../../services/drrmApi';
import type { HotlineEntry } from '../../types/dashboard';

/** Logos by hotline id, taken from the existing static list. */
const LOGO_BY_ID = new Map(
  Object.values(HOTLINES)
    .flat()
    .map((hotline) => [hotline.id, hotline.logo]),
);

/** Turns what the Java backend sends into the card data the pages already use. */
export function toHotlineEntry(dto: HotlineDto): HotlineEntry {
  return { id: dto.id, name: dto.name, number: dto.number, logo: LOGO_BY_ID.get(dto.id) };
}

/** The hotlines of one tab, loaded from the Java backend. */
export function useHotlines(agency: string | undefined): HotlineEntry[] {
  const [hotlines, setHotlines] = useState<HotlineEntry[]>([]);

  useEffect(() => {
    if (!isHotlineAgency(agency)) return;
    let cancelled = false;
    fetchHotlines(agency)
      .then((rows) => {
        if (!cancelled) setHotlines(rows.map(toHotlineEntry));
      })
      .catch(() => {
        if (!cancelled) setHotlines([]);
      });
    return () => {
      cancelled = true;
    };
  }, [agency]);

  return hotlines;
}