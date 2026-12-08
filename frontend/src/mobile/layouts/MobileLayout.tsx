import { useCallback, useState } from 'react';
import { Outlet } from 'react-router';
import { MobileMenu } from '../components/MobileMenu';
import { MobileNavBar } from '../components/MobileNavBar';

/** Shell for every mobile screen: top app bar, full-screen menu and the routed screen. */
export function MobileLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <MobileNavBar onOpenMenu={() => setMenuOpen(true)} />
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
      {menuOpen && <MobileMenu onClose={closeMenu} />}
    </div>
  );
}
