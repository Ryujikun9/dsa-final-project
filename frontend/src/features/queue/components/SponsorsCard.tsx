import { useState } from 'react';
import prevIcon from '../../../assets/queue/sponsor-prev.svg';
import nextIcon from '../../../assets/queue/sponsor-next.svg';
import type { Sponsor, SponsorId } from '../../../data/queue';

interface SponsorsCardProps {
  /** "View All Goods" link (Figma 1375:4905). */
  onViewAll: () => void;
  /** Clicking the logo opens that sponsor's Donated Relief Items popup. */
  onOpenSponsor: (id: SponsorId) => void;
  /** Sponsors to show (from useSponsors). */
  sponsors: readonly Sponsor[];
}

/** "SPONSORS" carousel (Figma Frame 43, 1221:5084). The arrows switch slides as local state and wrap around. */
export function SponsorsCard({ onViewAll, onOpenSponsor, sponsors }: SponsorsCardProps) {
  const [index, setIndex] = useState(0);
  const sponsor = sponsors[index % sponsors.length];
  const step = (delta: number) => setIndex((current) => (current + delta + sponsors.length) % sponsors.length);

  if (!sponsor) return null;

  return (
    <section
      aria-labelledby="sponsors-title"
      aria-roledescription="carousel"
      className="relative flex h-sponsors-h w-full flex-col items-center rounded-queue bg-white pt-7 pb-6 shadow-queue"
    >
      <h2 id="sponsors-title" className="text-headline font-bold text-black">
        SPONSORS
      </h2>
      <button
        type="button"
        onClick={() => onOpenSponsor(sponsor.id)}
        aria-label={`See items donated by ${sponsor.name}`}
        className={`cursor-pointer ${sponsor.logoClass}`}
      >
        <img src={sponsor.logo} alt={sponsor.logoAlt} className="size-full object-contain" />
      </button>
      <button
        type="button"
        onClick={onViewAll}
        className="absolute top-7.75 right-8 cursor-pointer font-sans text-xs font-bold text-sponsor-link hover:underline"
      >
        View All Goods
      </button>
      <p className="mt-auto text-xl text-black">Thank you for your service!</p>
      <button
        type="button"
        aria-label="Previous sponsor"
        onClick={() => step(-1)}
        className="absolute top-30.75 left-6.25 size-9.25 cursor-pointer"
      >
        <img src={prevIcon} alt="" className="size-full" />
      </button>
      <button
        type="button"
        aria-label="Next sponsor"
        onClick={() => step(1)}
        className="absolute top-30.75 right-6.25 size-9.25 cursor-pointer"
      >
        <img src={nextIcon} alt="" className="size-full" />
      </button>
    </section>
  );
}
