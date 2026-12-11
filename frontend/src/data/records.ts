import uwanImage from '../assets/records/uwan.jpg';
import pepitoImage from '../assets/records/pepito.jpg';
import kristineImage from '../assets/records/kristine.jpg';
import carinaImage from '../assets/records/carina.jpg';
import cycloneImage from '../assets/dashboard/news-cyclone.jpg';
import mayonImage from '../assets/weather/mayon-photo.jpg';
import floodImage from '../assets/info-center/fact-flood.jpg';
import volcanicImage from '../assets/dashboard/news-volcanic.jpg';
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
    hazards: 'Strong winds, Heavy rain',
    description:
      'Typhoon Pepito crossed the Bicol Region in November 2024, bringing strong winds and heavy rain that prompted evacuations and disrupted communities in Albay and Camarines Sur.',
  },
  {
    id: 'kristine',
    name: 'Severe Tropical Storm Kristine',
    date: 'Oct 22, 2024',
    affectedAreas: 'Albay, Camarines Sur',
    impact: 'high',
    image: kristineImage,
    hazards: 'Flooding, Landslide',
    description:
      'Severe Tropical Storm Kristine brought prolonged heavy rain to the Bicol Region in October 2024. Flooding and landslides affected communities, displaced residents, and disrupted roads and essential services.',
  },
  {
    id: 'carina',
    name: 'Typhoon Carina',
    date: 'July 21, 2024',
    affectedAreas: 'Albay, Camarines Sur',
    impact: 'low',
    image: carinaImage,
    hazards: 'Heavy rain, Flooding',
    description:
      'Typhoon Carina strengthened the southwest monsoon in July 2024, bringing periods of heavy rain and localized flooding to parts of Albay and Camarines Sur.',
  },
  {
    id: 'mayon-2023',
    name: 'Mayon Volcano Eruption',
    date: 'June 8, 2023',
    affectedAreas: 'Daraga, Camalig, Guinobatan',
    impact: 'high',
    image: mayonImage,
    hazards: 'Volcanic ash, Lahar',
    description:
      'The June 2023 unrest of Mount Mayon raised alert levels and displaced thousands of residents from communities inside the permanent danger zone as lava flows and pyroclastic activity threatened Albay.',
  },
  {
    id: 'ulysses',
    name: 'Typhoon Ulysses',
    date: 'Nov 12, 2020',
    affectedAreas: 'Albay, Camarines Sur',
    impact: 'high',
    image: floodImage,
    hazards: 'Flooding, Landslide',
    description:
      'Typhoon Ulysses brought heavy rain and widespread flooding to Luzon and the Bicol Region, inundating low-lying communities and damaging homes, roads, and agricultural areas.',
  },
  {
    id: 'ompong',
    name: 'Typhoon Ompong',
    date: 'Sep 15, 2018',
    affectedAreas: 'Albay, Camarines Sur',
    impact: 'moderate',
    image: cycloneImage,
    hazards: 'Strong winds, Heavy rain',
    description:
      'Typhoon Ompong caused strong winds and heavy rainfall across parts of Luzon and the Bicol Region, resulting in evacuation, blocked roads, fallen trees, and storm damage.',
  },
  {
    id: 'yolanda',
    name: 'Super Typhoon Yolanda',
    date: 'Nov 8, 2013',
    affectedAreas: 'Albay, Camarines Sur',
    impact: 'high',
    image: cycloneImage,
    hazards: 'Storm surge, Strong winds',
    description:
      'Super Typhoon Yolanda affected a wide section of the Philippines and brought destructive winds, heavy rain, storm surge, and widespread disruption to Bicol communities.',
  },
  {
    id: 'mina',
    name: 'Typhoon Mina',
    date: 'Aug 22, 2011',
    affectedAreas: 'Albay, Camarines Sur',
    impact: 'moderate',
    image: volcanicImage,
    hazards: 'Flooding, Landslide',
    description:
      'Typhoon Mina produced heavy monsoon-enhanced rain in Luzon and the Bicol Region, causing flooding, landslide threats, and temporary evacuations near vulnerable slopes and waterways.',
  },
  {
    id: 'durian',
    name: 'Super Typhoon Durian',
    date: 'Nov 30, 2006',
    affectedAreas: 'Albay, Camarines Sur',
    impact: 'high',
    image: mayonImage,
    hazards: 'Lahar, Flooding, Strong winds',
    description:
      'Super Typhoon Durian passed through the Bicol Region and triggered deadly lahars and debris flows from Mount Mayon, burying communities and damaging roads and homes across Albay.',
  },
];
