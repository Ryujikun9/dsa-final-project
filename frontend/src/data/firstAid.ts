import type { CareItem, FirstAidContent } from '../types/infoCenter';

/** Copied from Information Center - Wounded and Bleeding (Figma 776:4123). */
export const BLEEDING_STEPS: readonly CareItem[] = [
  {
    label: 'Stop the bleeding',
    text: 'Apply firm, direct pressure with a clean cloth or gauze; stack another layer on top if blood soaks through without removing the first. Raise an injured arm or leg above heart level if possible, and wash hands before and after care.',
  },
  {
    label: 'Clean the wound',
    text: "Once bleeding stops, gently wash with mild soap and warm water, then rinse thoroughly so soap doesn't irritate the cut.",
  },
  {
    label: 'Protect & dress',
    text: 'Apply antibiotic cream and cover with a sterile bandage. Change the bandage if it gets wet, dirty, or soaked through (or roughly 2–3 times per week / daily for routine care), softening stuck gauze with warm water or saline instead of yanking it off.',
  },
];

const BLEEDING_DOS: readonly CareItem[] = [
  { label: 'Wash up first', text: 'Wash your hands (or put on gloves) before and after treating the wound.' },
  { label: 'Layer extra gauze', text: 'Stack another clean cloth or gauze on top if blood soaks through the first layer.' },
  { label: 'Soften stuck bandages', text: 'Use warm water or sterile saline to loosen gauze before removing it.' },
  { label: 'Keep it clean and dry', text: 'Change the dressing whenever it gets wet, dirty, or soaked through.' },
];

export const BLEEDING_DONTS: readonly CareItem[] = [
  {
    label: 'Avoid tissue damage',
    text: 'Do not use hydrogen peroxide, rubbing alcohol, or iodine on open wounds, as they can harm healthy tissue.',
  },
  {
    label: 'Skip blood-thinning painkillers',
    text: 'Avoid aspirin or ibuprofen if bleeding is active, as they can interfere with clotting.',
  },
  {
    label: 'Limit tourniquets',
    text: "Do not use a tourniquet unless bleeding is severe and won't stop with direct pressure.",
  },
];

/**
 * TODO(content): the Figma frames for CPR, choking, fractures and burns are copies of
 * Wounded and bleeding, so they reuse its text under their own titles until real content exists.
 */
const BLEEDING_CARE = { steps: BLEEDING_STEPS, dos: BLEEDING_DOS, donts: BLEEDING_DONTS };

/** First-aid modal content, in the dashboard button order. */
export const FIRST_AID_CONTENT: readonly FirstAidContent[] = [
  { id: 'wounded-bleeding', slug: 'wounded-bleeding', title: 'Wounded and bleeding', ...BLEEDING_CARE },
  { id: 'thermal-burns', slug: 'thermal-burns', title: 'Thermal burns', ...BLEEDING_CARE },
  { id: 'bone-fracture-sprains', slug: 'bone-fracture-sprains', title: 'Bone fracture & sprains', ...BLEEDING_CARE },
  { id: 'hands-only-cpr', slug: 'hands-only-cpr', title: 'Hands-only CPR', ...BLEEDING_CARE },
  { id: 'choking', slug: 'choking', title: 'Choking', ...BLEEDING_CARE },
];
