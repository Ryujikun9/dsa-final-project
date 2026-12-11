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
import factTyphoon from '../assets/info-center/facts/typhoon.jpg';
import factVolcanic from '../assets/info-center/facts/volcanic.jpg';
import factLandslide from '../assets/info-center/facts/landslide.jpg';
import factFlood from '../assets/info-center/facts/flood.jpg';
import factEarthquake from '../assets/info-center/facts/earthquake.jpg';
import factFire from '../assets/info-center/facts/fire.jpg';
import aidWounded from '../assets/info-center/aid-wounded.svg';
import aidBurns from '../assets/info-center/aid-burns.svg';
import aidBone from '../assets/info-center/aid-bone.svg';
import aidCpr from '../assets/info-center/aid-cpr.svg';
import aidChoking from '../assets/info-center/aid-choking.svg';
import { HOTLINES } from './hotlines';
import type { FirstAidId } from '../routes';
import type {
  AwarenessFact,
  CareItem,
  FactLink,
  FirstAidIcon,
  FirstAidProcedure,
  InfoHotline,
  InfoTab,
  MobileGoBagItem,
  WeatherUpdateSlide,
} from '../types/infoCenter';
import type { InfoTopic } from '../routes';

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

/** The six Disaster Guidelines pages (Figma drop-down menu 2251:6743), listed in the top nav Information Center menu. */
export const GUIDE_MENU: readonly (InfoTab & { key: InfoTopic })[] = INFO_TABS.flatMap((tab) =>
  tab.key === 'home' ? [] : [{ ...tab, key: tab.key, label: tab.key === 'volcanic' ? 'Volcanic Eruption' : tab.label }],
);

/** Weather update carousel (Rectangle 82: Default, Variant2, Variant3). */
export const WEATHER_UPDATES: readonly WeatherUpdateSlide[] = [
  {
    id: 'rain',
    category: 'WEATHER',
    label: 'Weather Update',
    source: 'PAGASA',
    headline: 'Rainy weather conditions expected today',
    mobileHeadline: 'Rainy weather conditions expected today',
    image: weatherRain,
  },
  {
    id: 'volcanic',
    category: 'VOLCANO',
    label: 'Volcanic Activity',
    source: 'PHIVOLCS',
    headline: 'Phivolcs: Beware of possible Mayon lahar flow due to weather',
    mobileHeadline: 'Phivolcs: Beware of possible Mayon lahar flow due to weather',
    image: weatherVolcanic,
  },
  {
    id: 'cyclone',
    category: 'ADVISORY',
    label: 'Tropical Cyclones',
    source: 'PAGASA',
    headline: 'Typhoon Samuel exits PAR; amihan to bring strong winds, rough seas',
    mobileHeadline: 'Typhoon Samuel exits PAR; amihan to bring strong winds, rough seas',
    image: weatherCyclone,
  },
];

export const AWARENESS_TITLE = 'Disaster Awareness and Educational Facts';

const TYPHOON_FACTS: readonly CareItem[] = [
  {
    label: 'How they form',
    text: 'Warm-core, low-pressure systems that feed on ocean heat—typically needing sea surface temperatures above 26°C–27°C and forming at least ~5° from the equator.',
  },
  {
    label: 'Anatomy',
    text: 'A calm, low-pressure eye, a violent eyewall with the strongest winds and heaviest rain, and spiraling rainbands.',
  },
  {
    label: 'Biggest threats',
    text: 'Storm surges, inland flooding, and landslides often cause more deaths and damage than wind alone.',
  },
  {
    label: 'Rotation',
    text: 'Spins counterclockwise in the Northern Hemisphere and clockwise in the Southern Hemisphere.',
  },
  {
    label: 'Peak activity',
    text: 'Storms can form year-round in the western Pacific, though activity peaks around July–October.',
  },
  {
    label: 'Weakening over land',
    text: 'Typhoons lose strength rapidly once they make landfall or pass over cold ocean water because they lose their supply of warm moisture.',
  },
];

const TYPHOON_LINKS: readonly FactLink[] = [
  {
    title: 'What is the difference between a typhoon, cyclone, and hurricane?',
    url: 'https://gpm.nasa.gov/resources/faq/what-difference-between-typhoon-cyclone-and-hurricane',
  },
  {
    title: 'What Are Typhoons? Causes, Impacts and Solutions',
    url: 'https://climateimpactstracker.com/what-are-typhoons-causes-impacts-and-solutions',
  },
];

const VOLCANIC_FACTS: readonly CareItem[] = [
  {
    label: 'How they form',
    text: "Volcanoes form when molten rock (magma), gases, and ash rise from deep beneath the Earth's crust through weak spots or tectonic plate boundaries.",
  },
  {
    label: 'Types of eruptions',
    text: 'Eruptions can be quiet and effusive (flowing lava) or sudden and explosive, blasting ash, rocks, and hot gases high into the sky.',
  },
  {
    label: 'Biggest threats',
    text: 'Pyroclastic flows (fast-moving currents of hot gas and volcanic matter), lahars (volcanic mudflows), and heavy ashfall pose the greatest dangers.',
  },
  {
    label: 'Ashfall hazard',
    text: 'Volcanic ash is not soft like wood ash—it consists of tiny, sharp fragments of rock and glass that can damage lungs, roofs, and vehicle engines.',
  },
  {
    label: 'Alert levels',
    text: 'PHIVOLCS uses a 6-level alert system from Alert Level 0 (Normal) up to Alert Level 5 (Hazardous Eruption in progress).',
  },
  {
    label: 'Volcanic lightning',
    text: 'Friction between colliding ash particles inside an eruption plume often generates intense lightning storms above the crater.',
  },
];

const VOLCANIC_LINKS: readonly FactLink[] = [
  { title: 'Introduction to Volcanoes', url: 'https://www.phivolcs.dost.gov.ph/introduction-to-volcanoes' },
  { title: 'Volcanic eruptions', url: 'https://www.ifrc.org/our-work/what-disaster/volcanic-eruptions' },
];

/**
 * Hazard title cards that follow the title slide (Rectangle 84 Variant2-Variant7).
 * Clicking a card opens its facts pop-up (Figma educfacts-typhoon, educfacts-volcanic, ...).
 * TODO(content): the Landslide, Flood, Earthquake and Fire pop-ups in Figma still show the
 * typhoon facts and links (the first five of them), so they reuse that text until real content exists.
 */
export const AWARENESS_FACTS: readonly AwarenessFact[] = [
  {
    id: 'typhoon',
    title: 'Typhoon',
    image: hazardTyphoon,
    panelImage: factTyphoon,
    panelTitle: 'Typhoon Facts',
    facts: TYPHOON_FACTS,
    links: TYPHOON_LINKS,
    tint: 'navy',
  },
  {
    id: 'volcano',
    title: 'Volcano',
    image: hazardVolcano,
    panelImage: factVolcanic,
    panelTitle: 'Volcanic Eruption Facts',
    facts: VOLCANIC_FACTS,
    links: VOLCANIC_LINKS,
    tint: 'blue',
  },
  {
    id: 'landslide',
    title: 'Landslide',
    image: hazardLandslide,
    panelImage: factLandslide,
    panelTitle: 'Landslide Facts',
    facts: TYPHOON_FACTS.slice(0, 5),
    links: TYPHOON_LINKS,
    tint: 'navy',
  },
  {
    id: 'flood',
    title: 'Flood',
    image: hazardFlood,
    panelImage: factFlood,
    panelTitle: 'Flood Facts',
    facts: TYPHOON_FACTS.slice(0, 5),
    links: TYPHOON_LINKS,
    tint: 'blue',
  },
  {
    id: 'earthquake',
    title: 'Earthquake',
    image: hazardEarthquake,
    panelImage: factEarthquake,
    panelTitle: 'Earthquake Facts',
    facts: TYPHOON_FACTS.slice(0, 5),
    links: TYPHOON_LINKS,
    tint: 'navy',
  },
  {
    id: 'fire',
    title: 'Fire',
    image: hazardFire,
    panelImage: factFire,
    panelTitle: 'Facts About Fire',
    facts: TYPHOON_FACTS.slice(0, 5),
    links: TYPHOON_LINKS,
    tint: 'blue',
  },
];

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

/** Emergency hotline tiles (Rectangle 245): four local numbers from the Emergency Hotlines page. */
const INFO_HOTLINE_IDS = ['lgu-bacacay', 'pnp-bacacay', 'bfp-bacacay', 'bacacay-mdrrmo'];
const ALL_HOTLINES = Object.values(HOTLINES).flat();
export const INFO_HOTLINES: readonly InfoHotline[] = INFO_HOTLINE_IDS.flatMap((id) => {
  const hotline = ALL_HOTLINES.find((entry) => entry.id === id);
  return hotline ? [{ id: hotline.id, name: hotline.name, number: hotline.number }] : [];
});
