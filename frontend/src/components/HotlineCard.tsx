import copyIcon from '../assets/dashboard/copy-dark.png';
import phoneIcon from '../assets/hotlines/phone-call.svg';
import type { HotlineEntry } from '../types/dashboard';

interface HotlineCardProps {
  hotline: HotlineEntry;
}

const ACTION =
  'flex h-10.25 w-hotline-action cursor-pointer items-center justify-center gap-2.5 rounded-card text-xl font-semibold shadow-card';

/** Hotlines page card: logo, agency name, number, and Call / Copy buttons (Figma 806:5098). */
export function HotlineCard({ hotline }: HotlineCardProps) {
  const handleCall = () => {
    // TODO(unconnected): Call has no prototype action yet (should open tel:).
  };
  const handleCopy = () => {
    // TODO(unconnected): Copy has no prototype action yet (should copy the number).
  };

  return (
    <article className="flex h-hotline-card items-center gap-3.75 rounded-pill bg-white pr-8.25 pl-5.75 shadow-raised">
      <span className="flex h-26.25 w-hotline-logo shrink-0 items-center justify-center overflow-hidden rounded-full border-3 border-ink/20 bg-white shadow-inset">
        {hotline.logo && <img src={hotline.logo} alt="" className="h-18.25 w-13.25 object-contain" />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col self-start pt-10">
        <h3 className="min-h-14.75 text-2xl leading-tight font-semibold text-black">{hotline.name}</h3>
        <p className="text-hotline-number font-bold text-black">{hotline.number}</p>
      </div>
      <div className="flex shrink-0 flex-col gap-3.25 self-start pt-9.75">
        <button type="button" onClick={handleCall} aria-label={`Call ${hotline.name}`} className={`${ACTION} bg-navy text-white`}>
          Call
          <img src={phoneIcon} alt="" className="h-6.25 w-6.5" />
        </button>
        <button type="button" onClick={handleCopy} aria-label={`Copy ${hotline.name} number`} className={`${ACTION} bg-white text-ink`}>
          Copy
          <img src={copyIcon} alt="" className="size-4.75" />
        </button>
      </div>
    </article>
  );
}
