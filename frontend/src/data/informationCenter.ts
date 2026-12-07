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
import factLahar from '../assets/info-center/fact-lahar.jpg';
import factTsunami from '../assets/info-center/fact-tsunami.jpg';
import factEye from '../assets/info-center/fact-eye.jpg';
import factEarthquake from '../assets/info-center/fact-earthquake.jpg';
import factFlood from '../assets/info-center/fact-flood.jpg';
import factPanelLahar from '../assets/info-center/fact-panel-lahar.jpg';
import factPanelTsunami from '../assets/info-center/fact-panel-tsunami.jpg';
import factPanelTyphoon from '../assets/info-center/fact-panel-typhoon.jpg';
import factPanelEarthquake from '../assets/info-center/fact-panel-earthquake.jpg';
import factPanelFlood from '../assets/info-center/fact-panel-flood.jpg';
import aidWounded from '../assets/info-center/aid-wounded.svg';
import aidBurns from '../assets/info-center/aid-burns.svg';
import aidBone from '../assets/info-center/aid-bone.svg';
import aidCpr from '../assets/info-center/aid-cpr.svg';
import aidChoking from '../assets/info-center/aid-choking.svg';
import { BLEEDING_DONTS, BLEEDING_STEPS } from './firstAid';
import type {
  AwarenessFact,
  EducationalFactCare,
  FirstAidProcedure,
  GoBagItem,
  InfoHotline,
  InfoTab,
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

const EYE_TITLE = 'The "Eye" of the Storm is a Trap';
const EYE_FACT =
  'When the eye of a typhoon passes directly over your area, winds suddenly calm down and skies may clear, often lasting from a few minutes to over an hour before the eyewall hits from the opposite direction.';

/**
 * Fact slides that follow the title slide (Rectangle 84: Variant2, Variant3, Variant5,
 * Variant5, Variant6, Variant7). Clicking slide N opens Educational Facts panel N
 * (Figma 1607:8995, 1607:9195, 1607:9155, 1607:9035, 1607:9075, 1607:9115).
 * TODO(content): in Figma, slides 4-6 repeat the "Eye of the Storm" text, and panel 6
 * shows the flood photo while slide 6 shows the typhoon.
 */
export const AWARENESS_FACTS: readonly AwarenessFact[] = [
  {
    id: 'lahar',
    title: 'Rain Triggers Lahar Even Without an Eruption',
    fact: 'Heavy typhoon rains can mobilize loose volcanic ash and debris resting on volcano slopes, creating fast-moving mudflows (lahar) months or even years after an eruption ends.',
    image: factLahar,
    panelImage: factPanelLahar,
  },
  {
    id: 'tsunami',
    title: 'A Receding Ocean is Nature’s Tsunami Warning',
    fact: 'Before a tsunami strikes, the ocean often pulls back dramatically, exposing the seafloor, reefs, and stranded fish.',
    image: factTsunami,
    panelImage: factPanelTsunami,
  },
  { id: 'eye', title: EYE_TITLE, fact: EYE_FACT, image: factEye, panelImage: factPanelTyphoon },
  { id: 'earthquake', title: EYE_TITLE, fact: EYE_FACT, image: factEarthquake, panelImage: factPanelEarthquake },
  { id: 'flood', title: EYE_TITLE, fact: EYE_FACT, image: factFlood, panelImage: factPanelFlood },
  { id: 'typhoon', title: EYE_TITLE, fact: EYE_FACT, image: factEye, panelImage: factPanelFlood },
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

/** Emergency Go-Bag checklist, one array per column (Component 23). */
export const GO_BAG_COLUMNS: readonly (readonly GoBagItem[])[] = [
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

/** Readiness shown in the Go-Bag ring. Static for now; it does not follow the checkboxes. */
export const GO_BAG_READINESS = '0%';

/** Emergency hotline pills (Group 175). The design shows the same placeholder number six times. */
export const INFO_HOTLINES: readonly InfoHotline[] = [
  { id: 'hotline-1', number: '0909-090-09090' },
  { id: 'hotline-2', number: '0909-090-09090' },
  { id: 'hotline-3', number: '0909-090-09090' },
  { id: 'hotline-4', number: '0909-090-09090' },
  { id: 'hotline-5', number: '0909-090-09090' },
  { id: 'hotline-6', number: '0909-090-09090' },
];
