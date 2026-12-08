import copyIcon from '../../../../assets/dashboard/copy-dark.png';
import checkIcon from '../../../../assets/incident-report/check-circle.svg';
import type { HotlineEntry } from '../../../../types/dashboard';
import { useCopyFeedback } from '../../../../lib/useCopyFeedback';

interface MobileHotlineCardProps {
  hotline: HotlineEntry;
  /** Shown under the name, e.g. "Police". */
  category: string;
}

/** Hotline card: logo, name, category, number and Copy (same logo and copy icon as desktop). Copy turns green and says Copied after each press. */
export function MobileHotlineCard({ hotline, category }: MobileHotlineCardProps) {
  const { copied, copy } = useCopyFeedback(hotline.number);

  return (
    <article className="flex min-h-mobile-hotline-card items-center gap-2 rounded-aid border-2 border-surface bg-white py-3 pr-3.5 pl-1">
      <span className="flex h-mobile-hotline-logo-h w-mobile-hotline-logo-w shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-ink/20 bg-white shadow-inset">
        {hotline.logo && <img src={hotline.logo} alt="" className="h-12.75 w-9 object-contain" />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="text-mobile-hotline-label font-semibold text-black">{hotline.name}</h3>
        <p className="text-mobile-ticket-detail text-muted">{category}</p>
        <div className="flex items-center justify-between gap-2">
          <p className="text-mobile-hotline-phone font-bold whitespace-nowrap text-black">{hotline.number}</p>
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? `${hotline.name} number copied` : `Copy ${hotline.name} number`}
            aria-live="polite"
            className={`flex h-mobile-hotline-copy-h w-mobile-hotline-copy shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-card text-base font-semibold shadow-mobile-copy transition ${
              copied ? 'bg-success/15 text-success-deep' : 'bg-white text-ink'
            }`}
          >
            {copied ? 'Copied' : 'Copy'}
            <img src={copied ? checkIcon : copyIcon} alt="" className="size-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
