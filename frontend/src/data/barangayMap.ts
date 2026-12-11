import type {
  DisasterHazardType,
  HazardLandZone,
  HazardRiskLevel,
  LatLng,
  MapLayerKey,
  MapMarker,
  MapZone,
} from '../types/dashboard';
import { EVACUATION_CENTERS } from './evacuation';

/** Map view, default planning zones, and official Barangay 1 (Poblacion, Bacacay) hazard map data. */

export const MAP_CENTER: LatLng = [13.2938, 123.7932];
export const MAP_ZOOM = 15;

export const MAP_LAYERS: readonly { key: MapLayerKey; label: string; dotClass: string }[] = [
  { key: 'safe', label: 'Safe Zone', dotClass: 'bg-zone-safe' },
  { key: 'danger', label: 'Danger Zone', dotClass: 'bg-zone-danger' },
  { key: 'evacuation', label: 'Evacuation Zone', dotClass: 'bg-primary' },
];

export const SAFE_ZONES: readonly MapZone[] = [
  {
    id: 'safe-1',
    name: 'Purok 3 & BECS Inland Grounds',
    description: 'Lower flood/lahar susceptibility area near Bacacay East Central School',
    polygon: [
      [13.2928, 123.7888],
      [13.2936, 123.7916],
      [13.2904, 123.7934],
      [13.2886, 123.7926],
      [13.2896, 123.7892],
    ],
  },
];

export const DANGER_ZONES: readonly MapZone[] = [
  {
    id: 'danger-1',
    name: 'Purok 1 – Purok 2 Coastal Strip',
    description: 'Prone to storm surge, coastal flooding, and lahar flow',
    polygon: [
      [13.2971, 123.7922],
      [13.2969, 123.7966],
      [13.2952, 123.7968],
      [13.2953, 123.7920],
    ],
  },
];

export const EVACUATION_MARKERS: readonly MapMarker[] = EVACUATION_CENTERS.map(({ id, name, position }) => ({
  id,
  name,
  position,
}));

export const HAZARD_TYPE_META: Record<
  DisasterHazardType,
  { label: string; defaultDescription: string; badgeClass: string; color: string }
> = {
  lahar: {
    label: 'Lahar',
    defaultDescription: 'This zone is susceptible to lahar flow during volcanic eruptions or heavy rainfall.',
    badgeClass: 'border-danger/35 bg-danger/12 text-danger',
    color: '#e63539',
  },
  flood: {
    label: 'Flood',
    defaultDescription: 'This zone is susceptible to flooding during prolonged or intense rainfall.',
    badgeClass: 'border-primary/35 bg-primary/12 text-primary',
    color: '#1f5fa8',
  },
  'storm-surge': {
    label: 'Storm Surge',
    defaultDescription: 'This coastal zone is susceptible to storm surge inundation during tropical cyclones.',
    badgeClass: 'border-purple-600/35 bg-purple-600/12 text-purple-700',
    color: '#7e22ce',
  },
  landslide: {
    label: 'Landslide',
    defaultDescription: 'This sloped zone is susceptible to soil erosion and landslides.',
    badgeClass: 'border-amber-600/35 bg-amber-500/15 text-amber-800',
    color: '#d97706',
  },
  typhoon: {
    label: 'Typhoon',
    defaultDescription: 'This zone is exposed to severe typhoon winds and flying debris.',
    badgeClass: 'border-sky-600/35 bg-sky-500/15 text-sky-800',
    color: '#0284c7',
  },
  earthquake: {
    label: 'Earthquake',
    defaultDescription: 'This zone has elevated seismic ground-shaking or liquefaction risk.',
    badgeClass: 'border-orange-600/35 bg-orange-500/15 text-orange-800',
    color: '#ea580c',
  },
  fire: {
    label: 'Fire',
    defaultDescription: 'This dense residential zone has high fire spread susceptibility.',
    badgeClass: 'border-red-600/35 bg-red-500/15 text-red-700',
    color: '#dc2626',
  },
};

export const HAZARD_RISK_META: Record<
  HazardRiskLevel,
  { label: string; zoneClass: string; pillClass: string }
> = {
  'very-high': {
    label: 'Very High',
    zoneClass: 'map-zone map-zone--very-high',
    pillClass: 'bg-danger text-white',
  },
  high: {
    label: 'High',
    zoneClass: 'map-zone map-zone--high',
    pillClass: 'bg-orange-500 text-white',
  },
  moderate: {
    label: 'Moderate',
    zoneClass: 'map-zone map-zone--moderate',
    pillClass: 'bg-purple-600 text-white',
  },
  low: {
    label: 'Low',
    zoneClass: 'map-zone map-zone--low',
    pillClass: 'bg-zone-safe text-white',
  },
};

/**
 * Default Barangay 1 (Poblacion, Bacacay) hazard zones derived from the official
 * Flood Susceptibility, Lahar Susceptibility, and Storm Surge maps.
 */
export const DEFAULT_HAZARD_ZONES: readonly HazardLandZone[] = [
  {
    id: 'default-danger-zone',
    name: 'Barangay 1 Danger Zone',
    hazardType: 'lahar',
    riskLevel: 'high',
    description: 'Single danger zone covering the barangay areas at higher disaster risk.',
    polygon: [
      [13.2971, 123.7922],
      [13.2969, 123.7966],
      [13.2952, 123.7968],
      [13.2953, 123.7920],
    ],
    active: true,
    isDefault: true,
  },
];

export interface OfficialHazardMapMeta {
  id: 'flood' | 'lahar' | 'storm-surge';
  title: string;
  subtitle: string;
  image: string;
  publishedBy: string;
  date: string;
  source: string;
  legend: readonly { label: string; swatchClass: string }[];
}

export const OFFICIAL_HAZARD_MAPS: readonly OfficialHazardMapMeta[] = [
  {
    id: 'flood',
    title: 'Barangay 1 Flood Susceptibility Map',
    subtitle: 'Municipality of Bacacay · Barangay 1 (Scale 1:3600 · WGS 1984)',
    image: '/hazard-maps/flood-susceptibility.jpg',
    publishedBy: 'Barangay Council of Barangay 1',
    date: 'October 21, 2024',
    source: 'MDRRMO, NAMRIA & PHIVOLCS 2018',
    legend: [
      { label: 'Very High Susceptibility to Flooding', swatchClass: 'bg-red-500' },
      { label: 'High Susceptibility to Flooding', swatchClass: 'bg-rose-300' },
      { label: 'Moderate Susceptibility to Flooding', swatchClass: 'bg-purple-500' },
      { label: 'Low Susceptibility to Flooding', swatchClass: 'bg-lime-300' },
    ],
  },
  {
    id: 'lahar',
    title: 'Barangay 1 Lahar Susceptibility Map',
    subtitle: 'Municipality of Bacacay · Barangay 1 (Scale 1:3600 · WGS 1984)',
    image: '/hazard-maps/lahar-susceptibility.jpg',
    publishedBy: 'Barangay Council of Barangay 1',
    date: 'October 21, 2024',
    source: 'MDRRMO, NAMRIA & PHIVOLCS 2018',
    legend: [
      { label: 'Areas Highly Prone to Lahar', swatchClass: 'bg-red-400' },
      { label: 'Areas Moderately Prone to Lahar', swatchClass: 'bg-purple-300' },
      { label: 'Areas Least Prone to Lahar', swatchClass: 'bg-lime-200' },
    ],
  },
  {
    id: 'storm-surge',
    title: 'Barangay 1 Storm Surge Map',
    subtitle: 'Municipality of Bacacay · Barangay 1 (Scale 1:3600 · WGS 1984)',
    image: '/hazard-maps/storm-surge.jpg',
    publishedBy: 'Barangay Council of Barangay 1',
    date: 'October 21, 2024',
    source: 'MDRRMO, NAMRIA & PHIVOLCS 2018',
    legend: [
      { label: 'Within 5 meters elevation above sea level', swatchClass: 'bg-orange-200' },
      { label: 'Within 7 meters elevation above sea level', swatchClass: 'bg-purple-500' },
    ],
  },
];
