import { createContext, useContext } from 'react';

/**
 * Prefix for paths built by screens shared between public and admin.
 * Empty on public screens; "/admin" inside AdminLayout, so a shared page's links stay in admin.
 */
export const RouteBaseContext = createContext('');

/** Returns a function that puts the current route base in front of an absolute path. */
export function useWithBase() {
  const base = useContext(RouteBaseContext);
  return (path: string) => `${base}${path}`;
}
