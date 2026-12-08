import { useCallback, useEffect, useRef, useState } from 'react';
import type { HouseholdRequest } from '../../../data/admin/queue';
import {
  fetchAdminOverview,
  fetchAdminRequests,
  markRequestClaimed,
  toHouseholdRequest,
  type AdminOverviewDto,
} from '../../../services/adminQueue';

const REFRESH_MS = 15_000;

export type AdminLoadState = 'loading' | 'ready' | 'error';

/**
 * Live data for the Admin Queue page: the overview (distribution, serving / next, totals)
 * and every household request. Refreshes every 15 s and after Mark as Claimed.
 */
export function useAdminQueue() {
  const [overview, setOverview] = useState<AdminOverviewDto | null>(null);
  const [requests, setRequests] = useState<readonly HouseholdRequest[]>([]);
  const [state, setState] = useState<AdminLoadState>('loading');
  const [claimError, setClaimError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const reload = useCallback(() => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    Promise.all([fetchAdminOverview(controller.signal), fetchAdminRequests(controller.signal)])
      .then(([nextOverview, rows]) => {
        setOverview(nextOverview);
        setRequests(rows.map(toHouseholdRequest));
        setState('ready');
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setState((current) => (current === 'ready' ? 'ready' : 'error'));
      });
  }, []);

  useEffect(() => {
    reload();
    const timer = window.setInterval(reload, REFRESH_MS);
    return () => {
      window.clearInterval(timer);
      controllerRef.current?.abort();
    };
  }, [reload]);

  /** Marks a request as claimed on the server, shows it right away, then reloads the real numbers. */
  const markClaimed = useCallback(
    async (id: number) => {
      setClaimError(null);
      setRequests((current) => current.map((r) => (r.id === id ? { ...r, status: 'claimed', queueNo: '—' } : r)));
      try {
        await markRequestClaimed(id);
      } catch {
        setClaimError('Could not mark the request as claimed. Please try again.');
      } finally {
        reload();
      }
    },
    [reload],
  );

  return { overview, requests, state, reload, markClaimed, claimError };
}
