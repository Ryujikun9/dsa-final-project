export type DemographicKey = 'population' | 'senior' | 'pwd' | 'pregnant';

export interface DemographicStat {
  key: DemographicKey;
  label: string;
  value: number;
}

export interface WeatherReading {
  dateLabel: string;
  temperatureC: number;
  temperatureF: number;
  feelsLikeC: number;
  windKph: number;
  humidityPct: number;
  rainChancePct: number;
  uvIndex: number;
}

export interface NewsSlide {
  id: string;
  category: string;
  headline: string;
  url?: string;
  image: string;
}

export type HotlineCategory = 'flood' | 'fire' | 'crime' | 'rescue';

export interface Hotline {
  id: string;
  name: string;
  phone: string;
}

export interface IncidentSummary {
  id: string;
  label: string;
  count: number;
}

export interface EvacuationCenterNearby {
  id: string;
  name: string;
  address: string;
  distanceKm: number;
}

export type MapLayerKey = 'safe' | 'danger' | 'evacuation';

export type LatLng = [number, number];

export interface MapZone {
  id: string;
  name: string;
  description?: string;
  polygon: LatLng[];
}

export interface MapMarker {
  id: string;
  name: string;
  position: LatLng;
}

export type ForecastIcon = 'rain' | 'cloud' | 'partly' | 'sun';

export interface CurrentConditions {
  dateLabel: string;
  temperatureC: number;
  condition: string;
  feelsLikeC: number;
  highC: number;
  lowC: number;
  windKph: number;
  humidityPct: number;
  rainChancePct: number;
  uvIndex: number;
  updatedAt: string;
}

export interface ForecastDay {
  id: string;
  /** Short label for the 7-day table, e.g. "Today" or "Thu". */
  day: string;
  date: string;
  icon: ForecastIcon;
  condition: string;
  rainChancePct: number;
  highC: number;
  lowC: number;
}

/** compact = the dashboard card, expanded = the Open Barangay Map modal. */
export type MapSize = 'compact' | 'expanded';

/** Relief-goods queue status shown on Main Dashboard - After Typhoon. */
export interface QueueStatus {
  line: string;
  priority: string;
  nowServing: string;
  upNext: string;
}

/** One slice of the barangay population (general population or a priority sector). */
export interface PopulationGroup {
  key: DemographicKey;
  /** Label next to the donut slice. */
  chartLabel: string;
  count: number;
}

/** Copy for one tab of the Demographics panel. */
export interface DemographicView {
  key: DemographicKey;
  tabLabel: string;
  centerLabel: string;
  description: string;
}

/** One card on the Hotlines page. */
export interface HotlineEntry {
  id: string;
  name: string;
  number: string;
  /** Agency logo; omitted where Figma shows an empty circle. */
  logo?: string;
}

export type DisasterHazardType =
  | 'lahar'
  | 'flood'
  | 'storm-surge'
  | 'landslide'
  | 'typhoon'
  | 'earthquake'
  | 'fire';

export type HazardRiskLevel = 'very-high' | 'high' | 'moderate' | 'low';

/** Admin-managed or default disaster hazard land zone displayed on Barangay & Evacuation maps. */
export interface HazardLandZone {
  id: string;
  name: string;
  hazardType: DisasterHazardType;
  riskLevel: HazardRiskLevel;
  description: string;
  polygon: readonly LatLng[];
  active: boolean;
  isDefault?: boolean;
}

export type Amenity = 'water' | 'medical' | 'restroom' | 'bed';

/** Evacuation center on the Evacuation Plans screen. */
export interface EvacuationCenter {
  id: string;
  name: string;
  address: string;
  coverageArea: string;
  coveragePolygon: readonly LatLng[];
  distanceKm: number;
  position: LatLng;
  capacity: number;
  evacuees: number;
  isFull: boolean;
  amenities: readonly Amenity[];
  isCustom?: boolean;
}

export type ImpactLevel = 'high' | 'moderate' | 'low';

/** One typhoon on the Historical Records screen. There is no detail screen (flow doc, screen 6). */
export interface TyphoonRecord {
  id: string;
  name: string;
  /** Date as Figma prints it, e.g. "Nov 9, 2025". */
  date: string;
  affectedAreas: string;
  impact: ImpactLevel;
  image: string;
  /** Shown in the detail panel; Figma only provides these for Super Typhoon Uwan. */
  hazards?: string;
  description?: string;
}

export type TicketPriority = 'critical' | 'high' | 'medium' | 'low';
export type TicketStatus = 'dispatched' | 'resolved';

/** One card on Incident Report - Track Status. No detail screen (flow doc, screen 13). */
export interface IncidentTicket {
  id: string;
  priority: TicketPriority;
  category: string;
  location: string;
  status: TicketStatus;
  summary: string;
  responseUnit: string;
  authoritiesNotified: string;
  dispatchUpdate: string;
  reportedAt: string;
  reportedBy: string;
}
