import homeIcon from '../assets/sidebar/home.svg';
import evacuationIcon from '../assets/sidebar/evacuation.png';
import recordsIcon from '../assets/sidebar/records.png';
import incidentReportIcon from '../assets/sidebar/incident-report.png';
import infoCenterIcon from '../assets/sidebar/info-center.png';
import adminIcon from '../assets/sidebar/admin.svg';
import { ADMIN_ROUTES, ROUTES } from '../routes';

export interface NavItem {
  label: string;
  to: string;
  icon: string;
  /** Size and offset of the icon inside its 70px slot, from the Figma ICON 1-10 components. */
  iconClass: string;
}

/** Sidebar items in Figma order (Sidebar component set, node 580:1038). */
export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Home', to: ROUTES.dashboard, icon: homeIcon, iconClass: 'size-13 ml-2' },
  { label: 'Evacuation Plans', to: ROUTES.evacuation, icon: evacuationIcon, iconClass: 'h-10 w-10.25 ml-3.5' },
  { label: 'Historical Records', to: ROUTES.records, icon: recordsIcon, iconClass: 'h-10.5 w-10 ml-3.75' },
  { label: 'Incident Report', to: ROUTES.incidentReport, icon: incidentReportIcon, iconClass: 'size-10.75 ml-3.75' },
  { label: 'Information Center', to: ROUTES.infoCenter, icon: infoCenterIcon, iconClass: 'size-12.5 ml-2.5' },
  // Not in Figma: the way into the admin dashboard. Editing there still needs the admin sign-in.
  { label: 'Admin', to: ADMIN_ROUTES.dashboard, icon: adminIcon, iconClass: 'size-11 ml-3.5' },
];

export interface TopNavLink {
  label: string;
  to: string;
}

/** Top navigation links in Figma order (Desktop frames, node 2066:18640). Information Center is a menu. */
export const TOP_NAV_LINKS: readonly TopNavLink[] = [
  { label: 'Home', to: ROUTES.dashboard },
  { label: 'Evacuation Plans', to: ROUTES.evacuation },
  { label: 'Historical Records', to: ROUTES.records },
  { label: 'Incident Report', to: ROUTES.incidentReport },
];

/** Items under "Information Center ⌄". */
export const INFO_CENTER_MENU: readonly TopNavLink[] = [
  { label: 'Information Center', to: ROUTES.infoCenter },
  { label: 'Emergency Hotlines', to: ROUTES.hotlines },
  { label: 'Relief Queue', to: ROUTES.queue },
];
