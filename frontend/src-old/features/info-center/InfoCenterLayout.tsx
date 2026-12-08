import { Outlet } from 'react-router';
import { InfoCenterTabs } from './components/InfoCenterTabs';

/** Shared frame for every Information Center screen: topic tabs, then the current view. */
export function InfoCenterLayout() {
  return (
    <div className="pt-11.5">
      <InfoCenterTabs />
      <Outlet />
    </div>
  );
}
