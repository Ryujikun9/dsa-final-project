import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { ROUTES } from '../../routes';
import { signedOutDestination, useSession } from './session';

/**
 * Wraps the logged-in layouts (/admin and /mayor). Without a session it opens Sign In and comes back
 * here afterwards; right after Log out it goes to the public Home page instead.
 */
export function RequireSession({ children }: { children: ReactNode }) {
  const session = useSession();
  const location = useLocation();
  if (session) return children;
  if (signedOutDestination() === 'home') return <Navigate to={ROUTES.dashboard} replace />;
  return <Navigate to={ROUTES.signIn} replace state={{ from: location.pathname + location.search }} />;
}
