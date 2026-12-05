import { ADMIN_NAV_ITEMS } from '../data/admin/navigation';
import { Sidebar } from './Sidebar';

/**
 * Admin sidebar (Figma Desktop - Admin: Sidebar, Size=Collapsed | Expanded).
 * Same look and collapse/hover behavior as the public sidebar, with the admin items.
 */
export function AdminSidebar() {
  return <Sidebar items={ADMIN_NAV_ITEMS} />;
}
