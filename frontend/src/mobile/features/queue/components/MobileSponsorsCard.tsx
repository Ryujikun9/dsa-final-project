import { useState } from 'react';
import prevIcon from '../../../../assets/queue/sponsor-prev.svg';
import nextIcon from '../../../../assets/queue/sponsor-next.svg';
import type { Sponsor, SponsorId } from '../../../../data/queue';
import { mobileSponsorLogo } from '../../../data/queue';

interface MobileSponsorsCardProps {
  onViewAll: () => void;
  /** Tapping the logo opens that sponsor's Donated Relief Items popup. */
  onOpenSponsor: (id: SponsorId) => void;
  /** Sponsors to show (from useSponsors). */
  sponsors: readonly Sponsor[];
}

/** "SPONSORS" carousel (Figma 1114:11131 and its slides 1114:9654). Arrows wrap around, like desktop. */
export function MobileSponsorsCard({ onViewAll, onOpenSponsor, sponsors }: MobileSponsorsCardProps) {
  const [index, setIndex] = useState(0);
  const sponsor = sponsors[index % sponsors.length];
  const step = (delta: number) => setIndex((current) => (current + delta + sponsors.length) % sponsors.length);

  if (!sponsor) return null;

  return (
    <section
      aria-labelledby="mobile-sponsors-title"
      aria-roledescription="carousel"
      className="relative h-mobile-queue-sponsors rounded-mobile-queue bg-white font-display shadow-mobile-queue"
    >
      <button
        type="button"
        onClick={onViewAll}
        className="absolute top-3.75 right-3.5 cursor-pointer font-sans text-mobile-caption font-bold text-sponsor-link hover:text-black hover:underline"
      >
        View All Goods
      </button>
      <h2 id="mobile-sponsors-title" className="absolute inset-x-0 top-10.75 text-center text-mobile-sponsors leading-[normal] font-bold text-black">
        SPONSORS
      </h2>
      <div className="absolute inset-x-0 top-23.75 flex h-28 items-center justify-center">
        <button
          type="button"
          onClick={() => onOpenSponsor(sponsor.id)}
          aria-label={`See items donated by ${sponsor.name}`}
          className={`cursor-pointer ${mobileSponsorLogo(sponsor.id).card}`}
        >
          <img src={sponsor.logo} alt={sponsor.logoAlt} className="size-full object-contain" />
        </button>
      </div>
      <button type="button" aria-label="Previous sponsor" onClick={() => step(-1)} className="absolute top-31 left-4.75 size-8 cursor-pointer">
        <img src={prevIcon} alt="" className="size-full" />
      </button>
      <button type="button" aria-label="Next sponsor" onClick={() => step(1)} className="absolute top-31 right-4.75 size-8 cursor-pointer">
        <img src={nextIcon} alt="" className="size-full" />
      </button>
      <p className="absolute inset-x-0 top-63.25 text-center text-mobile-lead leading-[normal] text-black">Thank you for your service!</p>
    </section>
  );
}
