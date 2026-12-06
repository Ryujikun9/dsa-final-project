import { useState } from 'react';
import prevIcon from '../../../assets/queue/sponsor-prev.svg';
import nextIcon from '../../../assets/queue/sponsor-next.svg';
import { SPONSORS } from '../../../data/queue';

/** "SPONSORS" carousel (Figma Frame 43, 1221:5084). The arrows switch slides as local state and wrap around. */
export function SponsorsCard() {
  const [index, setIndex] = useState(0);
  const sponsor = SPONSORS[index];
  const step = (delta: number) => setIndex((current) => (current + delta + SPONSORS.length) % SPONSORS.length);

  return (
    <section
      aria-labelledby="sponsors-title"
      aria-roledescription="carousel"
      className="relative flex h-sponsors-h w-full flex-col items-center rounded-queue bg-white pt-7 pb-6 shadow-queue"
    >
      <h2 id="sponsors-title" className="text-headline font-bold text-black">
        SPONSORS
      </h2>
      <img src={sponsor.logo} alt={sponsor.name} className={`object-contain ${sponsor.logoClass}`} />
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
