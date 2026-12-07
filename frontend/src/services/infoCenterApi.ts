/** Information Center endpoints (relative to the API base URL). */
export const INFO_CENTER_API = {
  goBagItems: '/go-bag/items',
  firstAid: '/first-aid',
  firstAidProcedure: (slug: string) => `/first-aid/${encodeURIComponent(slug)}`,
  awarenessFacts: '/preparedness/facts',
  guide: (topic: string) => `/preparedness/guides/${encodeURIComponent(topic)}`,
} as const;
