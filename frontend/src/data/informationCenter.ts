import tabHome from '../assets/info-center/tab-home.svg';
import tabTyphoon from '../assets/info-center/tab-typhoon.svg';
import tabVolcanic from '../assets/info-center/tab-volcanic.svg';
import tabLandslide from '../assets/info-center/tab-landslide.svg';
import tabFlood from '../assets/info-center/tab-flood.svg';
import tabEarthquake from '../assets/info-center/tab-earthquake.svg';
import tabFire from '../assets/info-center/tab-fire.svg';
import weatherRain from '../assets/info-center/weather-rain.jpg';
import weatherVolcanic from '../assets/info-center/weather-volcanic.jpg';
import weatherCyclone from '../assets/info-center/weather-cyclone.jpg';
import hazardTyphoon from '../assets/info-center/hazard-typhoon.jpg';
import hazardVolcano from '../assets/info-center/hazard-volcano.jpg';
import hazardLandslide from '../assets/info-center/hazard-landslide.jpg';
import hazardFlood from '../assets/info-center/hazard-flood.jpg';
import hazardEarthquake from '../assets/info-center/hazard-earthquake.jpg';
import hazardFire from '../assets/info-center/hazard-fire.jpg';
import factPanelLahar from '../assets/info-center/fact-panel-lahar.jpg';
import factPanelTyphoon from '../assets/info-center/fact-panel-typhoon.jpg';
import factPanelEarthquake from '../assets/info-center/fact-panel-earthquake.jpg';
import factPanelFlood from '../assets/info-center/fact-panel-flood.jpg';
import aidWounded from '../assets/info-center/aid-wounded.svg';
import aidBurns from '../assets/info-center/aid-burns.svg';
import aidBone from '../assets/info-center/aid-bone.svg';
import aidCpr from '../assets/info-center/aid-cpr.svg';
import aidChoking from '../assets/info-center/aid-choking.svg';
import { BLEEDING_DONTS, BLEEDING_STEPS } from './firstAid';
import { HOTLINES } from './hotlines';
import type { FirstAidId } from '../routes';
import type {
  AwarenessFact,
  EducationalFactCare,
  FirstAidIcon,
  FirstAidProcedure,
  InfoHotline,
  InfoTab,
  MobileGoBagItem,
  WeatherUpdateSlide,
} from '../types/infoCenter';

/** Navigation set C, in Figma order (Component 50). */
export const INFO_TABS: readonly InfoTab[] = [
  { key: 'home', label: 'Home', icon: tabHome, iconClass: 'size-11.25' },
  { key: 'typhoon', label: 'Typhoon', icon: tabTyphoon, iconClass: 'h-8.75 w-8.25' },
  { key: 'volcanic', label: 'Volcanic', icon: tabVolcanic, iconClass: 'h-9.75 w-12' },
  { key: 'landslide', label: 'Landslide', icon: tabLandslide, iconClass: 'h-10.5 w-10.25' },
  { key: 'flood', label: 'Flood', icon: tabFlood, iconClass: 'h-9.25 w-10.5' },
  { key: 'earthquake', label: 'Earthquake', icon: tabEarthquake, iconClass: 'size-11' },
  { key: 'fire', label: 'Fire', icon: tabFire, iconClass: 'size-10' },
];

/** Weather update carousel (Rectangle 82: Default, Variant2, Variant3). */
export const WEATHER_UPDATES: readonly WeatherUpdateSlide[] = [
  {
    id: 'rain',
    category: 'WEATHER',
    label: 'Weather Update',
    headline: 'summary',
    mobileHeadline: 'Rainy weather conditions expected today',
    image: weatherRain,
  },
  {
    id: 'volcanic',
    category: 'VOLCANO',
    label: 'Volcanic Activity',
    headline: 'title',
    mobileHeadline: 'Phivolcs: Beware of possible Mayon lahar flow due to weather',
    image: weatherVolcanic,
  },
  {
    id: 'cyclone',
    category: 'ADVISORY',
    label: 'Tropical Cyclones',
    headline: 'summary',
    mobileHeadline: 'Typhoon Samuel exits PAR; amihan to bring strong winds, rough seas',
    image: weatherCyclone,
  },
];

export const AWARENESS_TITLE = 'Disaster Awareness and Educational Facts';

/**
 * Hazard title cards that follow the title slide (Figma 1661:6752, Rectangle 84 Variant2-Variant7).
 * Clicking card N opens Educational Facts panel N.
 * TODO(content): Figma shows "INSERT TITLE CARD HERE (TYPHOON)" and so on, so each card shows
 * the hazard name until the real titles exist. Volcano and Fire have no panel photo in Figma
 * yet, so their panels reuse the card photo; Landslide reuses the lahar panel photo.
 */
export const AWARENESS_FACTS: readonly AwarenessFact[] = [
  { id: 'typhoon', title: 'Typhoon', image: hazardTyphoon, panelImage: factPanelTyphoon, tint: 'navy' },
  { id: 'volcano', title: 'Volcano', image: hazardVolcano, panelImage: hazardVolcano, tint: 'blue' },
  { id: 'landslide', title: 'Landslide', image: hazardLandslide, panelImage: factPanelLahar, tint: 'navy' },
  { id: 'flood', title: 'Flood', image: hazardFlood, panelImage: factPanelFlood, tint: 'blue' },
  { id: 'earthquake', title: 'Earthquake', image: hazardEarthquake, panelImage: factPanelEarthquake, tint: 'navy' },
  { id: 'fire', title: 'Fire', image: hazardFire, panelImage: hazardFire, tint: 'blue' },
];

/**
 * Text in every Educational Facts panel. TODO(content): all six Figma panels still show the
 * "Wounded and bleeding" first-aid text, so it is reused here until real content exists.
 */
export const EDUCATIONAL_FACT_CARE: EducationalFactCare = { steps: BLEEDING_STEPS, donts: BLEEDING_DONTS };

/** First aid buttons in Figma order (Component 15/Component 17). */
export const FIRST_AID_PROCEDURES: readonly FirstAidProcedure[] = [
  { id: 'wounded-bleeding', label: 'Wounded and bleeding', icon: aidWounded, iconClass: 'h-11.25 w-11' },
  { id: 'thermal-burns', label: 'Thermal burns', icon: aidBurns, iconClass: 'h-9.75 w-13' },
  { id: 'bone-fracture-sprains', label: 'Bone fracture & sprains', icon: aidBone, iconClass: 'h-10.75 w-11.25' },
  { id: 'hands-only-cpr', label: 'Hands-only CPR', icon: aidCpr, iconClass: 'h-11 w-11.75' },
  { id: 'choking', label: 'Choking', icon: aidChoking, iconClass: 'h-10 w-9.75' },
];

/** First aid button icons (Component 15/Component 17), keyed by the procedure slug from the API. */
export const FIRST_AID_ICONS: Readonly<Record<FirstAidId, FirstAidIcon>> = {
  'wounded-bleeding': { icon: aidWounded, iconClass: 'h-11.25 w-11' },
  'thermal-burns': { icon: aidBurns, iconClass: 'h-9.75 w-13' },
  'bone-fracture-sprains': { icon: aidBone, iconClass: 'h-10.75 w-11.25' },
  'hands-only-cpr': { icon: aidCpr, iconClass: 'h-11 w-11.75' },
  choking: { icon: aidChoking, iconClass: 'h-10 w-9.75' },
};

/** Number of columns in the Go-Bag checklist (Component 23). */
export const GO_BAG_COLUMN_COUNT = 3;

/** Emergency Go-Bag checklist, one array per column (Component 23). */
export const GO_BAG_COLUMNS: readonly (readonly MobileGoBagItem[])[] = [
  [
    { id: 'water', label: 'Drinking Water' },
    { id: 'food', label: 'Non-Perishable Food' },
    { id: 'first-aid-kit', label: 'First Aid Kit' },
    { id: 'medications', label: 'Essential Medications' },
    { id: 'masks', label: 'Dust Masks' },
  ],
  [
    { id: 'flashlight', label: 'Flashlight' },
    { id: 'radio', label: 'Radio' },
    { id: 'power-bank', label: 'Power Bank' },
    { id: 'cash', label: 'Emergency Cash' },
    { id: 'clothes', label: 'Extra Clothes' },
  ],
  [
    { id: 'rope', label: 'Multi-Purpose Rope' },
    { id: 'documents', label: 'Personal Documents' },
    { id: 'sanitation', label: 'Sanitation Items' },
    { id: 'lighter', label: 'Lighter/Matches' },
    { id: 'goggles', label: 'Safety Goggles' },
  ],
];

/** Readiness shown in the Go-Bag ring: the share of checklist items ticked, e.g. "13%". */
export function goBagReadiness(checkedCount: number, totalItems: number): string {
  return `${totalItems === 0 ? 0 : Math.round((checkedCount / totalItems) * 100)}%`;
}

/** Emergency hotline pills (Group 175): local mobile numbers, one or two per agency, from the Emergency Hotlines page. */
const INFO_HOTLINE_IDS = ['bacacay-police', 'red-cross', 'albay-ems', 'bfp-bacacay', 'bacacay-mdrrmo', 'lgu-bacacay'];
const ALL_HOTLINES = Object.values(HOTLINES).flat();
export const INFO_HOTLINES: readonly InfoHotline[] = INFO_HOTLINE_IDS.flatMap((id) => {
  const hotline = ALL_HOTLINES.find((entry) => entry.id === id);
  return hotline ? [{ id: hotline.id, name: hotline.name, number: hotline.number }] : [];
});
