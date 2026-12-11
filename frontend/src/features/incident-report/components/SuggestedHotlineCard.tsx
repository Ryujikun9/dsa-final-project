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

/** Suggested hotline card: clicking anywhere copies the number (Figma: "Click card to copy number"). */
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

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={`Copy ${hotline.name} number ${hotline.numbers}`}
      className={`relative flex min-h-20 cursor-pointer flex-col rounded-search pt-2 pr-5 pb-1.5 pl-5.25 text-left transition hover:brightness-97 ${
        highlighted ? 'bg-ink-soft shadow-[1px_1px_3px_0_rgb(0_0_0/0.25)]' : 'border border-[#c0c0c0] bg-white'
      } ${className}`}
    >
      <span className={`font-heading text-[13px] leading-normal font-extrabold ${highlighted ? 'text-white' : 'text-black'}`}>
        {hotline.name}
      </span>
      <span className={`font-heading text-sm leading-normal font-extrabold ${highlighted ? 'text-success' : 'text-primary'}`}>
        {hotline.numbers}
      </span>
      <span
        className={`mt-0.5 mr-5 border-t pt-1 text-[10px] leading-normal ${
          highlighted ? 'border-white text-white' : 'border-black text-black'
        }`}
      >
        {hotline.appliesTo}
      </span>
      <span className="absolute top-3 right-5 flex items-center gap-1">
        {copied && <span className={`text-xs font-bold ${highlighted ? 'text-success' : 'text-primary'}`}>Copied</span>}
        <img src={highlighted ? copyOnDark : copyOnLight} alt="" className="size-5" />
      </span>
    </button>
  );
}
