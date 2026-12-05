import hintIcon from '../../../assets/incident-report/hint.png';
import { SUGGESTED_HOTLINES } from '../../../data/reportStepThree';
import { SuggestedHotlineCard } from './SuggestedHotlineCard';

/** Step 03.1 suggested hotlines, as in Figma (911 shown highlighted). */
export function SuggestedHotlines() {
  const last = SUGGESTED_HOTLINES.length - 1;

  return (
    <section aria-labelledby="suggested-hotlines" className="mx-2.5">
      <div className="flex items-center">
        <span className="size-2.5 rounded-full bg-success" />
        <h2 id="suggested-hotlines" className="ml-1.25 text-base font-bold text-navy">
          SUGGESTED EMERGENCY HOTLINES (LEGAZPI CITY &amp; NATIONAL)
        </h2>
        <span className="ml-auto text-base font-semibold text-primary">Tap number to call or copy</span>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {SUGGESTED_HOTLINES.map((hotline, index) => (
          <SuggestedHotlineCard
            key={hotline.id}
            hotline={hotline}
            highlighted={index === 0}
            className={index === last ? 'col-span-2' : ''}
          />
        ))}
      </div>
      <p className="mt-1.5 flex h-9 items-center gap-2 rounded-search bg-hint pr-6 pl-10 text-sm leading-tight text-placeholder shadow-inset-sm">
        <img src={hintIcon} alt="" className="size-5.25 shrink-0" />
        These are possible emergency hotlines you may contact directly depending on the type of incident or disaster,
        before or after submitting your Barangay report below.
      </p>
    </section>
  );
}
