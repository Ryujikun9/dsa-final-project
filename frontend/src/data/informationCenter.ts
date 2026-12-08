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
import type {
  AwarenessFact,
  EducationalFactCare,
  FirstAidIcon,
  FirstAidProcedure,
  GoBagItem,
  InfoHotline,
  InfoTab,
  WeatherUpdateSlide,
} from '../types/infoCenter';
import type { FirstAidId } from '../routes';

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

/*
 * Educational Facts panel text: Key Facts about the hazard on the left, safety DON'Ts on the right.
 * Keep each section about as long as the first-aid panels' so the text fits the fixed-height boxes.
 */
const TYPHOON_CARE: EducationalFactCare = {
  facts: [
    {
      label: 'About 20 a year',
      text: 'Around 20 tropical cyclones enter the Philippine Area of Responsibility (PAR) every year, and about 8 or 9 of them cross land, most often from July to October.',
    },
    {
      label: 'Wind signals 1 to 5',
      text: 'PAGASA raises Tropical Cyclone Wind Signals No. 1 to 5 for affected areas. The higher the number, the stronger the winds expected and the less time there is to prepare.',
    },
    {
      label: 'Storm surge is the deadliest threat',
      text: 'Strong winds can push seawater far inland. In 2013, Typhoon Yolanda (Haiyan) drove a storm surge over 5 meters high into Tacloban and nearby coastal towns.',
    },
  ],
  donts: [
    { label: 'Don’t trust the calm', text: 'When the eye passes, winds return from the other side, often stronger.' },
    { label: 'Don’t delay evacuating', text: 'Leave coastal and low-lying areas early once officials order it.' },
    { label: 'Don’t go near fallen power lines', text: 'Stay away from downed wires and the water around them.' },
  ],
};

const VOLCANO_CARE: EducationalFactCare = {
  facts: [
    {
      label: '24 active volcanoes',
      text: 'PHIVOLCS lists 24 active volcanoes in the Philippines, including Mayon in Albay and Taal in Batangas, two of the most active in the country.',
    },
    {
      label: 'Alert Levels 0 to 5',
      text: 'PHIVOLCS uses Volcano Alert Levels from 0 (normal) to 5 (hazardous eruption in progress). Danger zones around the volcano are widened as the level rises.',
    },
    {
      label: 'More than lava',
      text: 'Pyroclastic flows, ashfall, and lahar are often deadlier than lava. Lahar can strike months or years after an eruption when heavy rain washes loose ash and rock downhill.',
    },
  ],
  donts: [
    { label: 'Don’t enter danger zones', text: 'Stay out of the Permanent Danger Zone and any area PHIVOLCS extends.' },
    { label: 'Don’t breathe ash unprotected', text: 'Stay indoors during ashfall, or wear an N95 mask or damp cloth.' },
    { label: 'Don’t cross river channels', text: 'Lahar can rush down rivers from the volcano during heavy rain.' },
  ],
};

const LANDSLIDE_CARE: EducationalFactCare = {
  facts: [
    {
      label: 'Rain is the main trigger',
      text: 'Long or intense rainfall soaks slopes and makes them heavier and weaker, so most landslides in the Philippines happen during typhoons and monsoon rains.',
    },
    {
      label: 'Earthquakes trigger them too',
      text: 'Strong shaking can loosen soil and rock on steep slopes even in dry weather, and can leave cracks that fail later when the rains come.',
    },
    {
      label: 'Know the warning signs',
      text: 'New cracks in the ground or walls, tilting trees and posts, sudden muddy water in streams, and rumbling sounds can mean a slope is about to give way.',
    },
  ],
  donts: [
    { label: 'Don’t stay near steep slopes', text: 'Leave homes on or below unstable slopes during heavy rain.' },
    { label: 'Don’t return too soon', text: 'More slides can follow the first; wait for officials to say it is safe.' },
    { label: 'Don’t cross moving debris', text: 'Never walk or drive across flowing mud, rock, or debris.' },
  ],
};

const FLOOD_CARE: EducationalFactCare = {
  facts: [
    {
      label: 'Water is stronger than it looks',
      text: 'Just 15 cm (6 inches) of fast-moving water can knock an adult down, and about 60 cm (2 feet) can sweep away most cars.',
    },
    {
      label: 'Flash floods come fast',
      text: 'They can rise within minutes to a few hours of heavy rain, especially along rivers and creeks, in low-lying areas, and where drainage is clogged with garbage.',
    },
    {
      label: 'Floodwater carries disease',
      text: 'Wading in floodwater can expose you to leptospirosis, spread through the urine of infected rats. See a doctor if you get a fever after contact with floodwater.',
    },
  ],
  donts: [
    { label: 'Don’t walk or drive through floods', text: 'You cannot tell how deep or fast the water is.' },
    { label: 'Don’t touch electrical equipment', text: 'Switch off the main power before water enters your home.' },
    { label: 'Don’t let children play in floodwater', text: 'It can hide open manholes, debris, and sewage.' },
  ],
};

const EARTHQUAKE_CARE: EducationalFactCare = {
  facts: [
    {
      label: 'On the Ring of Fire',
      text: 'The Philippines lies between major tectonic plates and has many active faults, including the West Valley Fault that runs through Metro Manila.',
    },
    {
      label: 'Magnitude vs. intensity',
      text: 'Magnitude measures the energy released at the source. Intensity, rated I to X on the PHIVOLCS Earthquake Intensity Scale, describes how strongly each place felt it.',
    },
    {
      label: 'Watch for a tsunami',
      text: 'After strong shaking near the coast, a sudden drop or rise in sea level or a roaring sound from the sea means a tsunami may arrive within minutes. Go to high ground.',
    },
  ],
  donts: [
    { label: 'Don’t run outside while shaking', text: 'Drop, Cover, and Hold On until it stops.' },
    { label: 'Don’t use elevators', text: 'Take the stairs once shaking stops, as power may fail.' },
    { label: 'Don’t re-enter damaged buildings', text: 'Aftershocks can bring down weakened walls.' },
  ],
};

const FIRE_CARE: EducationalFactCare = {
  facts: [
    {
      label: 'Fire spreads fast',
      text: 'A small flame can grow into a major fire in less than 30 seconds, and a house can fill with thick, black smoke within minutes.',
    },
    {
      label: 'Smoke kills more than flames',
      text: 'Most fire deaths are caused by breathing smoke and toxic gases, not by burns. Stay low under the smoke, where the air is cleaner, as you get out.',
    },
    {
      label: 'March is Fire Prevention Month',
      text: 'The Bureau of Fire Protection (BFP) marks it in March, when hot, dry weather raises the risk. Faulty electrical wiring is among the leading causes of fires.',
    },
  ],
  donts: [
    { label: 'Don’t overload outlets', text: 'Avoid “octopus” connections and unplug unused appliances.' },
    { label: 'Don’t go back inside', text: 'Once you are out, stay out and call the BFP or 911.' },
    { label: 'Don’t use elevators', text: 'Use the stairs, as elevators can stop or open onto fire.' },
  ],
};

/**
 * Hazard title cards that follow the title slide (Figma 1661:6752, Rectangle 84 Variant2-Variant7).
 * Clicking card N opens Educational Facts panel N.
 * TODO(content): Figma shows "INSERT TITLE CARD HERE (TYPHOON)" and so on, so each card shows
 * the hazard name until the real titles exist. Volcano and Fire have no panel photo in Figma
 * yet, so their panels reuse the card photo; Landslide reuses the lahar panel photo.
 */
export const AWARENESS_FACTS: readonly AwarenessFact[] = [
  { id: 'typhoon', title: 'Typhoon', image: hazardTyphoon, panelImage: factPanelTyphoon, tint: 'navy', care: TYPHOON_CARE },
  { id: 'volcano', title: 'Volcano', image: hazardVolcano, panelImage: hazardVolcano, tint: 'blue', care: VOLCANO_CARE },
  { id: 'landslide', title: 'Landslide', image: hazardLandslide, panelImage: factPanelLahar, tint: 'navy', care: LANDSLIDE_CARE },
  { id: 'flood', title: 'Flood', image: hazardFlood, panelImage: factPanelFlood, tint: 'blue', care: FLOOD_CARE },
  {
    id: 'earthquake',
    title: 'Earthquake',
    image: hazardEarthquake,
    panelImage: factPanelEarthquake,
    tint: 'navy',
    care: EARTHQUAKE_CARE,
  },
  { id: 'fire', title: 'Fire', image: hazardFire, panelImage: hazardFire, tint: 'blue', care: FIRE_CARE },
];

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
