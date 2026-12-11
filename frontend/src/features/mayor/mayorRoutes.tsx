import { Navigate, type RouteObject } from 'react-router';
import { MayorLayout } from '../../layouts/MayorLayout';
import { MAYOR_ROUTES } from '../../routes';
import { MayorDashboardPage } from './MayorDashboardPage';

/** The Mayor's Command Center, under /mayor with its own layout (separate from the public and admin views). */
export const mayorRoutes: RouteObject = {
  path: MAYOR_ROUTES.root,
  element: <MayorLayout />,
  children: [
    { index: true, element: <Navigate to={MAYOR_ROUTES.dashboard} replace /> },
    { path: MAYOR_ROUTES.dashboard, element: <MayorDashboardPage /> },
    { path: '*', element: <Navigate to={MAYOR_ROUTES.dashboard} replace /> },
  ],
};
