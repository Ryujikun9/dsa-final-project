import uwanImage from '../assets/records/uwan.jpg';
import pepitoImage from '../assets/records/pepito.jpg';
import kristineImage from '../assets/records/kristine.jpg';
import carinaImage from '../assets/records/carina.jpg';
import type { ImpactLevel, TyphoonRecord } from '../types/dashboard';

export const IMPACT_LABELS: Record<ImpactLevel, string> = {
  high: 'High Impact',
  moderate: 'Moderate Impact',
  low: 'Low Impact',
};

/** Typhoon entries, copied from the Figma Historical Records frame. */
export const TYPHOON_RECORDS: readonly TyphoonRecord[] = [
  {
    id: 'uwan',
    name: 'Super Typhoon Uwan',
    date: 'Nov 9, 2025',
    affectedAreas: 'Albay, Camarines Sur',
    impact: 'high',
    image: uwanImage,
    hazards: 'Flooding, Landslide',
    description:
      'Super Typhoon Uwan (Fung-wong) was a massive November 2025 cyclone that battered the Bicol Region with catastrophic winds and torrential rain, triggering Mount Mayon lahar flows, severe flooding, and mass evacuations in Albay while bringing extreme Signal No. 5 winds, widespread inundation, and blocked roads to Camarines Sur.',
  },
  {
    id: 'pepito',
    name: 'Typhoon Pepito',
    date: 'Nov 16, 2024',
    affectedAreas: 'Albay, Camarines Sur',
    impact: 'moderate',
    image: pepitoImage,
  },
  {
    id: 'kristine',
    name: 'Severe Tropical Storm Kristine',
    date: 'Oct 22, 2024',
    affectedAreas: 'Albay, Camarines Sur',
    impact: 'high',
    image: kristineImage,
  },
  {
    id: 'carina',
    name: 'Typhoon Carina',
    date: 'July 21, 2024',
    affectedAreas: 'Albay, Camarines Sur',
    impact: 'low',
    image: carinaImage,
  },
];
