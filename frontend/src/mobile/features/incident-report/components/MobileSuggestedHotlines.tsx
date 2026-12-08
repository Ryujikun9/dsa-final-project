import hintIcon from '../../../../assets/incident-report/hint.png';
import { SUGGESTED_HOTLINES } from '../../../../data/reportStepThree';
import { MobileSuggestedHotlineCard } from './MobileSuggestedHotlineCard';

/** Step 03.1 suggested hotlines, one per row (911 shown highlighted, as in Figma). */
export function MobileSuggestedHotlines() {
  return (
    <section aria-labelledby="mobile-suggested-hotlines">
      <div className="flex gap-1">
        <span className="mt-1 size-2.5 shrink-0 rounded-full bg-success" />
        <h2 id="mobile-suggested-hotlines" className="text-mobile-hotline-name font-bold text-navy">
          SUGGESTED EMERGENCY HOTLINES (LEGAZPI CITY &amp; NATIONAL)
        </h2>
      </div>
      <p className="mt-1 text-right text-mobile-fine font-semibold text-primary">Tap number to call or copy</p>
      <div className="mt-2 flex flex-col gap-2.75 px-0.5">
        {SUGGESTED_HOTLINES.map((hotline, index) => (
          <MobileSuggestedHotlineCard key={hotline.id} hotline={hotline} highlighted={index === 0} />
        ))}
      </div>
      <p className="mt-3 flex items-center gap-2 rounded-search bg-hint px-3 py-2 text-mobile-hotline-note text-placeholder shadow-inset-sm">
        <img src={hintIcon} alt="" className="size-5.25 shrink-0" />
        These are possible emergency hotlines you may contact directly depending on the type of incident or disaster,
        before or after submitting your Barangay report below.
      </p>
    </section>
  );
}
