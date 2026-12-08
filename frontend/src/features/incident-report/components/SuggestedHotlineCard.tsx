import { useState } from 'react';
import copyOnDark from '../../../assets/incident-report/copy-light.svg';
import copyOnLight from '../../../assets/incident-report/copy-dark.svg';
import type { SuggestedHotline } from '../../../data/reportStepThree';

interface SuggestedHotlineCardProps {
  hotline: SuggestedHotline;
  /** The dark card, like the 911 card in Figma. */
  highlighted: boolean;
  className?: string;
}

/** Suggested hotline card with click-to-copy and tel: link. */
export function SuggestedHotlineCard({ hotline, highlighted, className = '' }: SuggestedHotlineCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(hotline.numbers);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const primaryTel = hotline.numbers.split('/')[0].trim().replace(/[^\d+]/g, '');

  return (
    <div
      className={`relative flex flex-col rounded-aid pt-2.25 pr-8 pb-1.5 pl-6.5 shadow-tile ${
        highlighted ? 'bg-ink-soft' : 'bg-white'
      } ${className}`}
    >
      <h3 className={`text-label leading-none font-extrabold ${highlighted ? 'text-white' : 'text-black'}`}>{hotline.name}</h3>
      <a
        href={primaryTel ? `tel:${primaryTel}` : undefined}
        className={`mt-0.5 w-fit text-base leading-none font-extrabold hover:underline ${
          highlighted ? 'text-success' : 'text-primary'
        }`}
      >
        {hotline.numbers}
      </a>
      <p
        className={`mt-0.5 border-t pt-1 text-sm leading-none ${
          highlighted ? 'border-white/40 text-white' : 'border-divider text-placeholder'
        }`}
      >
        {hotline.appliesTo}
      </p>
      <button
        type="button"
        onClick={() => void handleCopy()}
        aria-label={`Copy ${hotline.name} number`}
        className="absolute top-2.5 right-6 flex cursor-pointer items-center gap-1 rounded px-1 py-0.5 hover:opacity-80"
      >
        {copied && (
          <span className={`text-xs font-bold ${highlighted ? 'text-success' : 'text-primary'}`}>Copied</span>
        )}
        <img src={highlighted ? copyOnDark : copyOnLight} alt="" className="size-5.25" />
      </button>
    </div>
  );
}
