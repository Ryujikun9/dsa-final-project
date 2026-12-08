import type { SponsorId } from '../../data/queue';

/**
 * Claimed / unclaimed tag on an expanded queue row (Figma 1114:10693). The design shows
 * queue no. 1 claimed and no. 2 unclaimed, so the sample rows alternate.
 */
export const isClaimed = (index: number) => index % 2 === 0;

/** Sponsor logo size on the mobile carousel (Figma 1114:9654) and in the Donated Relief Items popup (1340:7227 / 7347 / 7382). */
export const MOBILE_SPONSOR_LOGO: Readonly<Record<string, { card: string; popup: string }>> = {
  dswd: { card: 'h-19.5 w-57.5', popup: 'mt-9.5 h-17 w-57.5' },
  redcross: { card: 'size-28', popup: 'mt-2.5 size-27.5' },
  smfoundation: { card: 'h-11 w-51', popup: 'mt-10 h-12.5 w-78' },
};

/** Mobile logo sizes for a sponsor, with a default for sponsors that have no design yet. */
export const mobileSponsorLogo = (id: SponsorId) =>
  MOBILE_SPONSOR_LOGO[id] ?? { card: 'size-19.5', popup: 'mt-6 size-24' };
