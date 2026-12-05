import cycloneImage from '../assets/dashboard/news-cyclone.jpg';
import volcanicImage from '../assets/dashboard/news-volcanic.jpg';
import type {
  EvacuationCenterNearby,
  Hotline,
  HotlineCategory,
  IncidentSummary,
  NewsSlide,
  WeatherReading,
} from '../types/dashboard';

/** Mock data for the Main Dashboard. Values follow the Figma frame (node 413:354). */

export const WEATHER_TODAY: WeatherReading = {
  dateLabel: 'Wednesday, November 18',
  temperatureC: 28,
  temperatureF: 82,
  feelsLikeC: 30,
  windKph: 45,
  humidityPct: 92,
  rainChancePct: 90,
  uvIndex: 2.1,
};

export const NEWS_SLIDES: readonly NewsSlide[] = [
  {
    id: 'cyclones',
    category: 'Philippine tropical cyclones',
    headline: 'After Typhoon Samuel’s exit, Philippines likely storm-free in coming days',
    url: 'https://www.rappler.com/philippines/weather/typhoon-samuel-northeast-monsoon-update-pagasa-forecast-november-10-2026-8am/',
    image: cycloneImage,
  },
  {
    id: 'volcanic',
    category: 'Volcanic activity',
    headline: 'Storm surge, lahar flow alert up in Bicol and Visayas region',
    image: volcanicImage,
  },
];

export const BARANGAY_HOTLINES: readonly Hotline[] = [
  { id: 'tanod-1', name: 'Barangay Tanod Security Desk', phone: '0917-555-0101' },
  { id: 'tanod-2', name: 'Barangay Tanod Security Desk', phone: '0917-555-0101' },
  { id: 'tanod-3', name: 'Barangay Tanod Security Desk', phone: '0917-555-0101' },
];

export const HOTLINE_TABS: readonly { key: HotlineCategory; label: string }[] = [
  { key: 'flood', label: 'Flood' },
  { key: 'fire', label: 'Fire' },
  { key: 'crime', label: 'Crime' },
  { key: 'rescue', label: 'Rescue' },
];

export const DISASTER_HOTLINES: Readonly<Record<HotlineCategory, Hotline>> = {
  flood: { id: 'flood', name: 'Flood', phone: '0917-555-0101' },
  fire: { id: 'fire', name: 'BFP Fire Station', phone: '0917-555-0101' },
  crime: { id: 'crime', name: 'PNP Police Station', phone: '0917-555-0101' },
  rescue: { id: 'rescue', name: 'MDRRMO Rescue', phone: '0917-555-0101' },
};

export const INCIDENTS: readonly IncidentSummary[] = [
  { id: 'i1', label: 'Fire Report', count: 10 },
  { id: 'i2', label: 'Fire Report', count: 10 },
  { id: 'i3', label: 'Fire Report', count: 10 },
  { id: 'i4', label: 'Fire Report', count: 10 },
  { id: 'i5', label: 'Fire Report', count: 10 },
];

export const NEAREST_EVACUATION: readonly EvacuationCenterNearby[] = Array.from({ length: 6 }, (_, index) => ({
  id: `evac-${index + 1}`,
  name: 'Legazpi City Science HS',
  address: 'Rizal St., Brgy. Em’s Barrio',
  distanceKm: 0.6,
}));
