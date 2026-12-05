import copyOnDark from '../../../assets/incident-report/copy-light.svg';
import copyOnLight from '../../../assets/incident-report/copy-dark.svg';
import type { SuggestedHotline } from '../../../data/reportStepThree';

interface SuggestedHotlineCardProps {
  hotline: SuggestedHotline;
  /** The dark card, like the 911 card in Figma. */
  highlighted: boolean;
  className?: string;
}

/** One suggested hotline on step 03.1 (static for now). */
export function SuggestedHotlineCard({ hotline, highlighted, className = '' }: SuggestedHotlineCardProps) {
  return (
    <div
      className={`relative flex flex-col rounded-aid pt-2.25 pr-8 pb-1.5 pl-6.5 shadow-tile ${
        highlighted ? 'bg-ink-soft' : 'bg-white'
      } ${className}`}
    >
      <h3 className={`text-label leading-none font-extrabold ${highlighted ? 'text-white' : 'text-black'}`}>{hotline.name}</h3>
      <p className={`mt-0.5 text-base leading-none font-extrabold ${highlighted ? 'text-success' : 'text-primary'}`}>{hotline.numbers}</p>
      <p
        className={`mt-0.5 border-t pt-1 text-sm leading-none ${
          highlighted ? 'border-white/40 text-white' : 'border-divider text-placeholder'
        }`}
      >
        {hotline.appliesTo}
      </p>
      <img src={highlighted ? copyOnDark : copyOnLight} alt="" className="absolute top-3 right-7 size-5.25" />
    </div>
  );
}
