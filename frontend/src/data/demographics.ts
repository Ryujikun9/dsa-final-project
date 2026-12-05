import type { DemographicKey, DemographicStat, DemographicView, PopulationGroup } from '../types/dashboard';

/**
 * Mock barangay population. Every number on the dashboard cards and the Demographics panel
 * is derived from these four counts, so the chart, tiles and cards always agree.
 * 'population' is the general population (residents outside the priority sectors).
 */
export const POPULATION_GROUPS: readonly PopulationGroup[] = [
  { key: 'pregnant', chartLabel: 'Pregnant Women', count: 569 },
  { key: 'pwd', chartLabel: 'Person With Disabilities', count: 3185 },
  { key: 'senior', chartLabel: 'Senior Citizens', count: 3473 },
  { key: 'population', chartLabel: 'General Population', count: 3097 },
];

export const POPULATION_AS_OF = 'December 4, 2026';

export const TOTAL_RESIDENTS = POPULATION_GROUPS.reduce((sum, group) => sum + group.count, 0);

export const PRIORITY_RESIDENTS = POPULATION_GROUPS.filter((group) => group.key !== 'population').reduce(
  (sum, group) => sum + group.count,
  0,
);

export function countFor(key: DemographicKey): number {
  return POPULATION_GROUPS.find((group) => group.key === key)?.count ?? 0;
}

export function shareOfResidents(count: number): number {
  return Math.round((count / TOTAL_RESIDENTS) * 100);
}

/** Tabs of the Demographics panel, in Figma order. */
export const DEMOGRAPHIC_VIEWS: readonly DemographicView[] = [
  {
    key: 'population',
    tabLabel: 'Population',
    centerLabel: 'Total population',
    description: 'Aggregate number of all individuals across both priority and general population groups.',
  },
  {
    key: 'senior',
    tabLabel: 'Senior Citizens',
    centerLabel: 'Senior citizens',
    description: 'Individuals aged 60 years and above eligible for specialized care and support.',
  },
  {
    key: 'pwd',
    tabLabel: 'Person With Disability',
    centerLabel: 'Person with disability',
    description: 'Persons with physical, mental, intellectual, or sensory impairments.',
  },
  {
    key: 'pregnant',
    tabLabel: 'Pregnant Women',
    centerLabel: 'Pregnant women',
    description: 'Expectant mothers requiring maternal health monitoring and accessible services.',
  },
];

/** The four cards at the top of the dashboard. Population shows every resident. */
export const DEMOGRAPHICS: readonly DemographicStat[] = DEMOGRAPHIC_VIEWS.map((view) => ({
  key: view.key,
  label: view.tabLabel,
  value: view.key === 'population' ? TOTAL_RESIDENTS : countFor(view.key),
}));

export function isDemographicKey(value: string | null): value is DemographicKey {
  return DEMOGRAPHIC_VIEWS.some((view) => view.key === value);
}
