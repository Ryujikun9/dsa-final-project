import type { FirstAidId, InfoTopic } from '../routes';

export type InfoTabKey = 'home' | InfoTopic;

export interface InfoTab {
  key: InfoTabKey;
  label: string;
  icon: string;
  /** Icon size from the Figma tab components (Component 35-41). */
  iconClass: string;
}

export interface WeatherUpdateSlide {
  id: string;
  label: string;
  headline: string;
  image: string;
  /** Source page of a scraped update (PAGASA / PHIVOLCS); the headline links to it. */
  url?: string;
}

export interface AwarenessFact {
  id: string;
  /** Hazard name shown on the card. */
  title: string;
  /** Full-bleed card photo. */
  image: string;
  /** Photo in the Educational Facts pop-up panel. */
  panelImage: string;
  /** Start colour of the dark overlay; Figma alternates two navy shades. */
  tint: 'navy' | 'blue';
  /** Text in the fact's Educational Facts pop-up panel. */
  care: EducationalFactCare;
}

/** Text in an Educational Facts pop-up panel. */
export interface EducationalFactCare {
  /** Key Facts about the hazard. */
  facts: readonly CareItem[];
  /** Linked sources for the hazard's educational facts. */
  sources: readonly FactSource[];
}

/** A linked source shown in an Educational Facts panel. */
export interface FactSource {
  title: string;
  url: string;
}

export interface FirstAidProcedure {
  id: FirstAidId;
  label: string;
  icon: string;
  iconClass: string;
}

export interface GoBagItem {
  id: string;
  label: string;
}

export interface InfoHotline {
  id: string;
  /** Agency name, for the copy button's label and the hover tip. */
  name: string;
  number: string;
}

/** One bullet in a first-aid section: a bold lead phrase, then the detail. */
export interface CareItem {
  label: string;
  text: string;
}

export interface FirstAidContent {
  id: FirstAidId;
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
  intro?: string;
  sections: readonly GuideSection[];
}

export interface DisasterGuide {
  topic: InfoTopic;
  title: string;
  phases: Record<GuidePhase, GuidePhaseContent>;
}

/** Icon for a first-aid button, looked up by the procedure's slug. */
export interface FirstAidIcon {
  icon: string;
  iconClass: string;
}
