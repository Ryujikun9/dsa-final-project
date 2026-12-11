import homeIcon from '../assets/sidebar/home.svg';
import evacuationIcon from '../assets/sidebar/evacuation.png';
import recordsIcon from '../assets/sidebar/records.png';
import incidentReportIcon from '../assets/sidebar/incident-report.png';
import infoCenterIcon from '../assets/sidebar/info-center.png';
import adminIcon from '../assets/sidebar/admin.svg';
import { ADMIN_ROUTES, MAYOR_ROUTES, ROUTES, infoGuidePath } from '../routes';
import { GUIDE_MENU } from './informationCenter';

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

/** Top navigation links in Figma order (Desktop frames, node 2066:18640). Incident Report and Information Center are menus. */
export const TOP_NAV_LINKS: readonly TopNavLink[] = [
  { label: 'Home', to: ROUTES.dashboard },
  { label: 'Evacuation Plans', to: ROUTES.evacuation },
  { label: 'Historical Records', to: ROUTES.records },
];

/** Items under "Incident Report ⌄" (replaces the New Report / Track Status tabs on the page). */
export const INCIDENT_REPORT_MENU: readonly TopNavLink[] = [
  { label: 'New Report', to: `${ROUTES.incidentReport}/1` },
  { label: 'Track Status', to: ROUTES.trackStatus },
];

/** Items under "Information Center ⌄": Overview, then the Disaster Guidelines pages (replaces the header dropdown). */
export const INFO_CENTER_MENU: readonly TopNavLink[] = [
  { label: 'Overview', to: ROUTES.infoCenter },
  ...GUIDE_MENU.map((guide) => ({ label: guide.label, to: infoGuidePath(guide.key) })),
];

/**
 * Admin top bar links (Figma 2370:7471): the public pages' admin versions. Incident Report has no menu here.
 * Relief Distribution is not in the Figma bar; it keeps the admin queue reachable now the sidebar is gone.
 * Evacuation Plans and Information Center are left out of the admin bar (Kath, 11 Dec); residents use the public ones.
 */
export const ADMIN_TOP_NAV_LINKS: readonly TopNavLink[] = [
  { label: 'Home', to: ADMIN_ROUTES.dashboard },
  { label: 'Historical Records', to: ADMIN_ROUTES.records },
  { label: 'Incident Report', to: ADMIN_ROUTES.incidentReport },
  { label: 'Relief Distribution', to: ADMIN_ROUTES.queue },
  // Way into the Mayor's Command Center (/mayor) until sign-in picks a role.
  { label: 'Mayor Dashboard', to: MAYOR_ROUTES.dashboard },
];

/** "Inventory ⌄" in the admin top bar, named after the four Inventory frames' titles. */
export const INVENTORY_MENU: readonly TopNavLink[] = [
  { label: 'Overview', to: ADMIN_ROUTES.inventoryDashboard },
  { label: 'Inventory Items', to: ADMIN_ROUTES.inventoryItems },
  { label: 'Bundles', to: ADMIN_ROUTES.inventoryBundles },
  { label: 'Stock Movement', to: ADMIN_ROUTES.inventoryLog },
];

/**
 * Mayor top bar links in Figma order (282:2838). The Mayor sees the staff (admin) version of each
 * page; Mayor Dashboard is the Mayor's own area under /mayor.
 */
export const MAYOR_TOP_NAV_LINKS: readonly TopNavLink[] = [
  { label: 'Home', to: ADMIN_ROUTES.dashboard },
  { label: 'Evacuation Plans', to: ADMIN_ROUTES.evacuation },
  { label: 'Historical Records', to: ADMIN_ROUTES.records },
  { label: 'Incident Report', to: ADMIN_ROUTES.incidentReport },
  { label: 'Information Center', to: ADMIN_ROUTES.infoCenter },
  { label: 'Inventory', to: ADMIN_ROUTES.inventoryDashboard },
  { label: 'Mayor Dashboard', to: MAYOR_ROUTES.dashboard },
];
