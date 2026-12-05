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
 * Medical, Fire, Rescue and Barangay are filled in as each frame is built.
 */
export const HOTLINES: Record<HotlineAgency, readonly HotlineEntry[]> = {
  police: [
    { id: 'national-emergency', name: 'National Emergency Hotline', number: '911' },
    { id: 'bacacay-police', name: 'Bacacay Municipal Police Station', number: '0998-598-5935', logo: pnpLogo },
    { id: 'pnp-albay', name: 'PNP Albay Hotline', number: '0909 441 0630', logo: pnpLogo },
    { id: 'pnp-bacacay', name: 'PNP Bacacay Hotline', number: '0908 571 5110', logo: pnpLogo },
  ],
  medical: [],
  fire: [],
  rescue: [],
  barangay: [],
};

export function isHotlineAgency(value: string | undefined): value is HotlineAgency {
  return HOTLINE_AGENCIES.some((agency) => agency.key === value);
}
