import type { InfoTopic } from '../routes';

export type InfoTabKey = 'home' | InfoTopic;

export interface InfoTab {
  key: InfoTabKey;
  label: string;
  icon: string;
  /** Icon size from the Figma tab components (Component 35-41). */
  iconClass: string;
}

/** Categories the news scraper files items under (drrm.scraper.sources[*].category). */
export type NewsCategory = 'WEATHER' | 'VOLCANO' | 'ADVISORY' | 'NEWS';

/** GET /api/news */
export interface NewsAdvisory {
  id: string;
  /** Scraper source name, e.g. "PAGASA Weather". */
  source: string;
  category: NewsCategory;
  title: string;
  summary: string;
  /** Link to the original advisory or article. */
  url: string;
  /** ISO 8601. For scraped web pages this is when the item was fetched. */
  publishedAt: string;
}

/** One slide of the Weather Update carousel: its label and photo, filled with the latest item of `category`. */
export interface WeatherUpdateSlide {
  category: NewsCategory;
  label: string;
  image: string;
  /**
   * Which field becomes the headline. PAGASA pages are scraped whole, so their `summary` is the
   * synopsis/advisory text and their `title` is only the page name.
   */
  headline: 'title' | 'summary';
}

/** GET /api/preparedness/facts */
export interface AwarenessFact {
  id: string;
  title: string;
  fact: string;
  /** Image URL; empty when the fact has none. */
  image: string;
}

/** Icon for a first-aid button, looked up by the procedure's slug. */
export interface FirstAidIcon {
  icon: string;
  iconClass: string;
}

/** GET /api/go-bag/items */
export interface GoBagItem {
  id: number;
  name: string;
  displayOrder: number;
}

export interface InfoHotline {
  id: string;
  number: string;
}

/** One bullet in a first-aid section: a bold lead phrase, then the detail. */
export interface CareItem {
  label: string;
  text: string;
}

/** GET /api/first-aid and /api/first-aid/{slug} */
export interface FirstAidContent {
  id: number;
  /** URL name, e.g. "wounded-bleeding". */
  slug: string;
  title: string;
  steps: readonly CareItem[];
  dos: readonly CareItem[];
  donts: readonly CareItem[];
}

export type GuidePhase = 'before' | 'during' | 'after';

export interface GuideSection {
  title: string;
  items: readonly string[];
}

export interface GuidePhaseContent {
  /** Italic lead sentence shown above the sections on some guides. */
  intro?: string | null;
  sections: readonly GuideSection[];
}

/** GET /api/preparedness/guides/{topic} */
export interface DisasterGuide {
  topic: InfoTopic;
  title: string;
  phases: Record<GuidePhase, GuidePhaseContent>;
}
