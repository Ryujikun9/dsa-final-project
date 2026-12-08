import pnpLogo from '../assets/hotlines/pnp-logo.png';
import type { HotlineAgency } from '../routes';
import type { HotlineEntry } from '../types/dashboard';

export interface HotlineTabItem {
  key: HotlineAgency;
  label: string;
}

/** Tabs on the Hotlines page, in Figma order. */
export const HOTLINE_AGENCIES: readonly HotlineTabItem[] = [
  { key: 'police', label: 'Police' },
  { key: 'medical', label: 'Medical' },
  { key: 'fire', label: 'Fire' },
  { key: 'rescue', label: 'Rescue' },
  { key: 'barangay', label: 'Barangay' },
];

/**
 * Hotline cards per tab, copied from the Figma frames (Hotlines - POLICE, node 806:4795).
 */
export const HOTLINES: Record<HotlineAgency, readonly HotlineEntry[]> = {
  police: [
    { id: 'national-emergency', name: 'National Emergency Hotline', number: '911' },
    { id: 'bacacay-police', name: 'Bacacay Municipal Police Station', number: '0998-598-5935', logo: pnpLogo },
    { id: 'pnp-albay', name: 'PNP Albay Hotline', number: '0909 441 0630', logo: pnpLogo },
    { id: 'pnp-bacacay', name: 'PNP Bacacay Hotline', number: '0908 571 5110', logo: pnpLogo },
  ],
  // Medical, Fire, Rescue and Barangay come from the mobile Hotlines frames. Their logos are not in the project yet.
  medical: [
    { id: 'provincial-health-office', name: 'Provincial Health Office', number: '(052) 437 8150' },
    { id: 'red-cross', name: 'Philippine Red Cross', number: '0907-933-8303' },
    { id: 'albay-ems', name: 'Albay Emergency Medical Services', number: '0947-570-0332' },
    { id: 'red-cross-albay', name: 'Philippine Red Cross Albay', number: '0947-570-0332' },
  ],
  fire: [
    { id: 'bfp-albay', name: 'BFP Albay Hotline', number: '(052) 481 5013' },
    { id: 'bfp-bacacay', name: 'BFP Bacacay Hotline', number: '0917-524-0697' },
  ],
  rescue: [
    { id: 'bacacay-mdrrmo', name: 'Bacacay MDRRMO', number: '0917-516-0037' },
    { id: 'apsemo', name: 'APSEMO (Albay Public Safety and Emergency Management Office)', number: '0998-598-5935' },
  ],
  barangay: [
    { id: 'lgu-bacacay', name: 'LGU Bacacay', number: '0930-793-7842' },
    { id: 'bacacay-municipal-hall', name: 'Bacacay Municipal Hall', number: '(052) 558-3243' },
  ],
};

export function isHotlineAgency(value: string | undefined): value is HotlineAgency {
  return HOTLINE_AGENCIES.some((agency) => agency.key === value);
}

export interface HotlineSearchResult {
  hotline: HotlineEntry;
  /** The tab the hotline is listed under, e.g. "Medical". */
  agencyLabel: string;
}

/**
 * Hotlines from every tab whose name or number contains the query (case ignored; spaces, dashes and
 * brackets ignored in numbers). A hotline listed under two tabs appears once.
 */
export function searchHotlines(query: string): HotlineSearchResult[] {
  const text = query.trim().toLowerCase();
  const digits = text.replace(/\D/g, '');
  const seen = new Set<string>();
  return HOTLINE_AGENCIES.flatMap(({ key, label }) =>
    HOTLINES[key]
      .filter((hotline) => {
        if (seen.has(hotline.id)) return false;
        const match =
          hotline.name.toLowerCase().includes(text) || (digits !== '' && hotline.number.replace(/\D/g, '').includes(digits));
        if (match) seen.add(hotline.id);
        return match;
      })
      .map((hotline) => ({ hotline, agencyLabel: label })),
  );
}
