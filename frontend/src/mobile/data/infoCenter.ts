import factEarthquake from '../../assets/info-center/fact-earthquake.jpg';
import factEye from '../../assets/info-center/fact-eye.jpg';
import factFlood from '../../assets/info-center/fact-flood.jpg';
import factLahar from '../../assets/info-center/fact-lahar.jpg';
import weatherVolcanic from '../../assets/info-center/weather-volcanic.jpg';
import { GO_BAG_COLUMNS } from '../../data/informationCenter';
import type { InfoTopic } from '../../routes';
import type { GoBagItem } from '../../types/infoCenter';

export interface MobileFactSlide {
  topic: InfoTopic;
  title: string;
  /** Desktop photo used for the slide. Fire has no photo in the project yet. */
  image?: string;
}

/**
 * "Facts about …" slides after the title slide (Figma educ-facts/mobile, 1661:14438 variants).
 * TODO(assets): the Figma photos could not be exported, so these reuse the closest desktop photos.
 */
export const MOBILE_FACT_SLIDES: readonly MobileFactSlide[] = [
  { topic: 'typhoon', title: 'Facts about Typhoon', image: factEye },
  { topic: 'volcanic', title: 'Facts about Volcanic Eruption', image: weatherVolcanic },
  { topic: 'landslide', title: 'Facts about Landslide', image: factLahar },
  { topic: 'flood', title: 'Facts about Flood', image: factFlood },
  { topic: 'earthquake', title: 'Facts about Earthquake', image: factEarthquake },
  { topic: 'fire', title: 'Facts about Fire' },
];

const GO_BAG_ITEMS = new Map(GO_BAG_COLUMNS.flat().map((item) => [item.id, item]));
const pick = (ids: readonly string[]): GoBagItem[] =>
  ids.map((id) => GO_BAG_ITEMS.get(id)).filter((item): item is GoBagItem => item !== undefined);

/** Go-Bag checklist in two columns, in the mobile Figma order (gobag/mobile 1661:14683). */
export const MOBILE_GO_BAG_COLUMNS: readonly (readonly GoBagItem[])[] = [
  pick(['water', 'documents', 'goggles', 'clothes', 'lighter', 'masks', 'first-aid-kit']),
  pick(['cash', 'flashlight', 'power-bank', 'sanitation', 'medications', 'food', 'radio']),
];
