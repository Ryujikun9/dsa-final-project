import burns1 from '../assets/info-center/first-aid/burns-1.jpg';
import burns2 from '../assets/info-center/first-aid/burns-2.jpg';
import burns3 from '../assets/info-center/first-aid/burns-3.jpg';
import choking1 from '../assets/info-center/first-aid/choking-1.jpg';
import choking2 from '../assets/info-center/first-aid/choking-2.jpg';
import choking3 from '../assets/info-center/first-aid/choking-3.jpg';
import cpr1 from '../assets/info-center/first-aid/cpr-1.jpg';
import cpr2 from '../assets/info-center/first-aid/cpr-2.jpg';
import cpr3 from '../assets/info-center/first-aid/cpr-3.jpg';
import fracture1 from '../assets/info-center/first-aid/fracture-1.jpg';
import fracture2 from '../assets/info-center/first-aid/fracture-2.jpg';
import fracture3 from '../assets/info-center/first-aid/fracture-3.jpg';
import wounded from '../assets/info-center/first-aid/wounded-1.jpg';
import type { CareItem, FirstAidContent } from '../types/infoCenter';

/** Copied from Information Center - Wounded and Bleeding (Figma 776:4123). */
const BLEEDING_STEPS: readonly CareItem[] = [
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

const BLEEDING_DONTS: readonly CareItem[] = [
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

/**
 * First-aid modal content, in the dashboard button order. Each procedure has its own step
 * illustrations (Figma firstaid/info instances); Wounded and bleeding shows one picture for all three steps.
 */
export const FIRST_AID_CONTENT: readonly FirstAidContent[] = [
  { id: 'wounded-bleeding', slug: 'wounded-bleeding', title: 'Wounded and bleeding', ...BLEEDING_CARE, stepImages: [wounded, wounded, wounded] },
  { id: 'thermal-burns', slug: 'thermal-burns', title: 'Thermal burns', ...BLEEDING_CARE, stepImages: [burns1, burns2, burns3] },
  {
    id: 'bone-fracture-sprains',
    slug: 'bone-fracture-sprains',
    title: 'Bone fracture & sprains',
    ...BLEEDING_CARE,
    stepImages: [fracture1, fracture2, fracture3],
  },
  { id: 'hands-only-cpr', slug: 'hands-only-cpr', title: 'Hands-only CPR', ...BLEEDING_CARE, stepImages: [cpr1, cpr2, cpr3] },
  { id: 'choking', slug: 'choking', title: 'Choking', ...BLEEDING_CARE, stepImages: [choking1, choking2, choking3] },
];
