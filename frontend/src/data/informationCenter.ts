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
import aidWounded from '../assets/info-center/aid-wounded.svg';
import aidBurns from '../assets/info-center/aid-burns.svg';
import aidBone from '../assets/info-center/aid-bone.svg';
import aidCpr from '../assets/info-center/aid-cpr.svg';
import aidChoking from '../assets/info-center/aid-choking.svg';
import type { FirstAidId } from '../routes';
import type { FirstAidIcon, InfoHotline, InfoTab, WeatherUpdateSlide } from '../types/infoCenter';

/*
 * Go-Bag items, awareness facts, first-aid content and disaster guides come from the backend
 * (see services/infoCenterApi.ts). Their starting content lives in backend/src/main/resources/seed.
 */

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
  { id: 'rain', label: 'Weather Update', headline: 'Rainy weather conditions expected today', image: weatherRain },
  {
    id: 'volcanic',
    label: 'Volcanic Activity',
    headline: 'Phivolcs: Beware of possible Mayon lahar flow due to weather',
    image: weatherVolcanic,
  },
  {
    id: 'cyclone',
    label: 'Tropical Cyclones',
    headline: 'Typhoon Samuel exits PAR; amihan to bring strong winds, rough seas',
    image: weatherCyclone,
  },
];

export const AWARENESS_TITLE = 'Disaster Awareness and Educational Facts';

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

/** Emergency hotline pills (Group 175). The design shows the same placeholder number six times. */
export const INFO_HOTLINES: readonly InfoHotline[] = [
  { id: 'hotline-1', number: '0909-090-09090' },
  { id: 'hotline-2', number: '0909-090-09090' },
  { id: 'hotline-3', number: '0909-090-09090' },
  { id: 'hotline-4', number: '0909-090-09090' },
  { id: 'hotline-5', number: '0909-090-09090' },
  { id: 'hotline-6', number: '0909-090-09090' },
];
