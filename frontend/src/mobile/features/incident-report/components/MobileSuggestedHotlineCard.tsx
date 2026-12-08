import copyOnDark from '../../../../assets/incident-report/copy-light.svg';
import copyOnLight from '../../../../assets/incident-report/copy-dark.svg';
import type { SuggestedHotline } from '../../../../data/reportStepThree';

interface MobileSuggestedHotlineCardProps {
  hotline: SuggestedHotline;
  /** The dark card, like the 911 card in Figma. */
  highlighted: boolean;
}

/** One suggested hotline on step 03.1 (static, like desktop). */
export function MobileSuggestedHotlineCard({ hotline, highlighted }: MobileSuggestedHotlineCardProps) {
  return (
    <div
      className={`relative flex min-h-mobile-hotline flex-col rounded-mobile-hotline px-3 pt-2.5 pb-2 shadow-tile ${
        highlighted ? 'bg-ink-soft' : 'bg-white'
      }`}
    >
      <h3 className={`pr-10 text-mobile-hotline-name font-extrabold ${highlighted ? 'text-white' : 'text-black'}`}>
        {hotline.name}
      </h3>
      <p
        className={`font-extrabold ${
          highlighted ? 'text-mobile-hotline-911 text-success' : 'text-mobile-hotline-number text-primary'
        }`}
      >
        {hotline.numbers}
      </p>
      <p
        className={`mt-1 border-t pt-1 text-mobile-hotline-note ${
          highlighted ? 'border-white/40 text-white' : 'border-divider text-placeholder'
        }`}
      >
        {hotline.appliesTo}
      </p>
      <img src={highlighted ? copyOnDark : copyOnLight} alt="" className="absolute top-3.5 right-4.5 size-5.25" />
    </div>
  );
}
