import { sponsorStyle, type DonatedItem, type DonationCategory, type Sponsor } from '../data/queue';
import { apiFetch } from './api';

/** One item as GET /api/sponsors returns it. */
interface DonationItemDto {
  name: string;
  category: string;
  quantity: number;
  unit: string;
}

/** One sponsor as GET /api/sponsors returns it. */
interface SponsorDto {
  /** Short code that picks the logo, e.g. "dswd". */
  code?: string;
  name: string;
  description?: string;
  /** Older name for description; accepted too. */
  subtitle?: string;
  items: DonationItemDto[];
}

const CATEGORIES: readonly DonationCategory[] = ['FOOD', 'HYGIENE', 'SHELTER', 'WATER', 'MEDICAL'];

/** Code for a sponsor that has none: "Philippine Red Cross" -> "philippineredcross", with the known ones mapped. */
const KNOWN_NAMES: Record<string, string> = {
  dswd: 'dswd',
  philippineredcross: 'redcross',
  redcross: 'redcross',
  smfoundation: 'smfoundation',
};
const codeFromName = (name: string) => {
  const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  return KNOWN_NAMES[slug] ?? slug;
};

const toItem = (dto: DonationItemDto): DonatedItem => {
  const category = dto.category?.toUpperCase() as DonationCategory;
  return {
    name: dto.name,
    category: CATEGORIES.includes(category) ? category : 'FOOD',
    quantity: Number(dto.quantity) || 0,
    unit: dto.unit ?? '',
  };
};

const toSponsor = (dto: SponsorDto): Sponsor => {
  const id = dto.code?.trim().toLowerCase() || codeFromName(dto.name);
  return {
    id,
    name: dto.name,
    description: dto.description ?? dto.subtitle ?? '',
    ...sponsorStyle(id, dto.name),
    items: (dto.items ?? []).map(toItem),
  };
};

/** GET /api/sponsors: every sponsor with its donated items. */
export async function fetchSponsors(signal?: AbortSignal): Promise<Sponsor[]> {
  const data = await apiFetch<SponsorDto[]>('/sponsors', { method: 'GET', signal });
  return data.map(toSponsor);
}

/** Body of POST /api/sponsors and PUT /api/sponsors/{code} (admin Manage Relief Sponsors & Donations). */
export interface SponsorInput {
  name: string;
  description: string;
  items: readonly DonatedItem[];
}

/** Adds a sponsor. Field errors come back as ApiError body { message, errors }. */
export async function createSponsor(input: SponsorInput): Promise<Sponsor> {
  return toSponsor(await apiFetch<SponsorDto>('/sponsors', { method: 'POST', body: JSON.stringify(input) }));
}

/** Replaces a sponsor's name, tagline and items. */
export async function updateSponsor(code: string, input: SponsorInput): Promise<Sponsor> {
  return toSponsor(await apiFetch<SponsorDto>(`/sponsors/${encodeURIComponent(code)}`, { method: 'PUT', body: JSON.stringify(input) }));
}

/** Removes a sponsor and its items. */
export const deleteSponsor = (code: string) => apiFetch<void>(`/sponsors/${encodeURIComponent(code)}`, { method: 'DELETE' });
