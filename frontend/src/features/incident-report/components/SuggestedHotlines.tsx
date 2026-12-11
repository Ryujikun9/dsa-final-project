import { SUGGESTED_HOTLINES } from '../../../data/reportStepThree';
import { SuggestedHotlineCard } from './SuggestedHotlineCard';

/** Step 03.1 suggested hotlines (Figma 1:15). The 911 card is dark; the last card spans the row. */
export function SuggestedHotlines() {
  const last = SUGGESTED_HOTLINES.length - 1;

  return (
    <section aria-labelledby="suggested-hotlines" className="mt-3.25">
      <div className="flex items-baseline">
        <h3 id="suggested-hotlines" className="font-heading text-[13px] leading-normal font-black text-navy">
          SUGGESTED EMERGENCY HOTLINES (BACACAY &amp; NATIONAL)
        </h3>
        <span className="ml-auto pr-12.5 font-heading text-xs font-bold tracking-[0.04em] text-navy">Click card to copy number</span>
      </div>
      <div className="mt-2 grid grid-cols-[537fr_543fr] gap-x-3.5 gap-y-1.75">
        {SUGGESTED_HOTLINES.map((hotline, index) => (
          <SuggestedHotlineCard
            key={hotline.id}
            hotline={hotline}
            highlighted={index === 0}
            className={index === last ? 'col-span-2' : ''}
          />
        ))}
      </div>
    </section>
  );
}
