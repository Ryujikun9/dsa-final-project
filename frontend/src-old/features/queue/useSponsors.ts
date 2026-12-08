import { useEffect, useState } from 'react';
import { SPONSORS, type Sponsor } from '../../data/queue';
import { fetchSponsors } from '../../services/sponsors';

/**
 * Sponsors from the backend (GET /api/sponsors). Shows the built-in list while loading,
 * and keeps it if the backend is down or has no sponsors, so the carousel is never empty.
 */
export function useSponsors(): readonly Sponsor[] {
  const [sponsors, setSponsors] = useState<readonly Sponsor[]>(SPONSORS);

  useEffect(() => {
    const controller = new AbortController();
    fetchSponsors(controller.signal)
      .then((list) => {
        if (list.length > 0) setSponsors(list);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.warn('Could not load sponsors from the backend; showing the built-in list.', error);
      });
    return () => controller.abort();
  }, []);

  return sponsors;
}
