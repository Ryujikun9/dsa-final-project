import { useState } from 'react';

import dswdLogo from '../../../assets/queue/sponsor-dswd.png';
import prevIcon from '../../../assets/queue/sponsor-prev.svg';
import nextIcon from '../../../assets/queue/sponsor-next.svg';

const sponsors = [
  {
    name: 'DSWD',
    logo: dswdLogo,
    description: 'Department of Social Welfare and Development',
  },
  {
    name: 'PHILIPPINE RED CROSS',
    logo: null,
    description: 'Philippine Red Cross',
  },
  {
    name: 'SM FOUNDATION',
    logo: null,
    description: 'SM Foundation',
  },
];

export function SponsorsCard() {

  // Tracks the currently displayed sponsor
  const [activeSponsor, setActiveSponsor] = useState(0);

  // Move to the next sponsor
  const nextSponsor = () => {
    setActiveSponsor((prev) =>
      (prev + 1) % sponsors.length
    );
  };

  // Move to the previous sponsor
  const previousSponsor = () => {
    setActiveSponsor((prev) =>
      (prev - 1 + sponsors.length) % sponsors.length
    );
  };

  const currentSponsor = sponsors[activeSponsor];

  return (
    <section
      aria-labelledby="sponsors-title"
      className="relative flex h-sponsors-h w-full flex-col items-center rounded-queue bg-white pt-10 shadow-queue"
    >
      <h2
        id="sponsors-title"
        className="text-headline font-bold text-black"
      >
        SPONSORS
      </h2>

      {/* Current Sponsor */}
      <div
        className="mt-9 flex h-29 w-sponsor-logo items-center justify-center"
        aria-live="polite"
      >
        {currentSponsor.logo ? (
          <img
            src={currentSponsor.logo}
            alt={currentSponsor.description}
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="text-center text-2xl font-bold text-blue-800">
            {currentSponsor.name}
          </span>
        )}
      </div>

      <p className="mt-8 text-xl text-black">
        Thank you for your service!
      </p>

      {/* Previous Button */}
      <button
        type="button"
        onClick={previousSponsor}
        aria-label="Previous sponsor"
        className="absolute top-32.5 left-6.25 flex size-9.25 items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95"
      >
        <img
          src={prevIcon}
          alt=""
          className="size-full"
        />
      </button>

      {/* Next Button */}
      <button
        type="button"
        onClick={nextSponsor}
        aria-label="Next sponsor"
        className="absolute top-32.5 right-6.25 flex size-9.25 items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95"
      >
        <img
          src={nextIcon}
          alt=""
          className="size-full"
        />
      </button>

    </section>
  );
}