
import { useEffect, useState } from 'react';

import dswdLogo from '../../../assets/queue/sponsor-dswd.png';
import prevIcon from '../../../assets/queue/sponsor-prev.svg';
import nextIcon from '../../../assets/queue/sponsor-next.svg';

interface DonationItem {
  id: number;
  itemName: string;
  quantity: number;
}

interface Sponsor {
  id: number;
  name: string;
  description: string;
  logoUrl: string | null;
  packages: DonationItem[];
}

const API_URL = 'http://localhost:8080/api/sponsors';

export function SponsorsCard() {
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [activeSponsor, setActiveSponsor] = useState(0);
  const [showPackages, setShowPackages] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSponsors = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error('Failed to fetch sponsors.');
        }

        const data: Sponsor[] = await response.json();

        setSponsors(data);
      } catch (err) {
        console.error('Sponsor loading error:', err);
        setError('Unable to load sponsors. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchSponsors();
  }, []);

  const nextSponsor = () => {
    setActiveSponsor((prev) => (prev + 1) % sponsors.length);
    setShowPackages(false);
  };

  const previousSponsor = () => {
    setActiveSponsor((prev) =>
      (prev - 1 + sponsors.length) % sponsors.length
    );
    setShowPackages(false);
  };

  const currentSponsor = sponsors[activeSponsor];

  const sponsorLogo =
    currentSponsor?.logoUrl ||
    (currentSponsor?.name.toUpperCase().includes('DSWD')
      ? dswdLogo
      : null);

  return (
    <section
      aria-labelledby="sponsors-title"
      aria-roledescription="carousel"
      className="relative flex h-sponsors-h w-full flex-col items-center rounded-queue bg-white pt-7 pb-6 shadow-queue"
    >
      <h2
        id="sponsors-title"
        className="text-headline font-bold text-black"
      >
        SPONSORS
      </h2>

      {loading ? (
        <p className="mt-10 text-gray-500">Loading sponsors...</p>
      ) : error ? (
        <p className="mt-10 px-5 text-center text-red-600">
          {error}
        </p>
      ) : sponsors.length === 0 ? (
        <p className="mt-10 text-gray-500">
          No sponsors available yet.
        </p>
      ) : (
        <>
          <div
            className="mt-9 flex h-29 w-sponsor-logo items-center justify-center"
            aria-live="polite"
          >
            {sponsorLogo ? (
              <img
                src={sponsorLogo}
                alt={currentSponsor.description}
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="text-center text-2xl font-bold text-blue-800">
                {currentSponsor.name}
              </span>
            )}
          </div>

          <p className="mt-5 text-xl text-black">
            Thank you for your service!
          </p>

          <p className="mt-1 px-5 text-center text-sm text-gray-600">
            {currentSponsor.description}
          </p>

          <button
            type="button"
            onClick={() => setShowPackages((prev) => !prev)}
            className="mt-3 rounded-lg bg-blue-800 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-900"
          >
            {showPackages
              ? 'Hide Package Details'
              : 'View Package Details'}
          </button>

          {showPackages && (
            <div className="mt-4 w-4/5 rounded-lg bg-gray-50 p-3">
              <h3 className="mb-2 text-center font-bold text-black">
                {currentSponsor.name} Donations
              </h3>

              <div className="flex flex-col gap-2">
                {currentSponsor.packages?.length > 0 ? (
                  currentSponsor.packages.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between border-b border-gray-200 pb-2 text-sm"
                    >
                      <span>{item.itemName}</span>
                      <span className="font-semibold">
                        {item.quantity} pcs
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-sm text-gray-500">
                    No donation packages available.
                  </p>
                )}
              </div>
            </div>
          )}

          {sponsors.length > 1 && (
            <>
              <button
                type="button"
                onClick={previousSponsor}
                aria-label="Previous sponsor"
                className="absolute top-32.5 left-6.25 flex size-9.25 items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95"
              >
                <img src={prevIcon} alt="" className="size-full" />
              </button>

              <button
                type="button"
                onClick={nextSponsor}
                aria-label="Next sponsor"
                className="absolute top-32.5 right-6.25 flex size-9.25 items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95"
              >
                <img src={nextIcon} alt="" className="size-full" />
              </button>
            </>
          )}
        </>
      )}
    </section>
  );
}
