import { Link, NavLink } from 'react-router';
import logo from '../../assets/sidebar/logo.png';
import { NAV_LINK_CLASS } from '../../components/TopNav';
import { ProfileMenu } from '../../components/ProfileMenu';
import { MAYOR_TOP_NAV_LINKS } from '../../data/navigation';
import { MAYOR_ROUTES } from '../../routes';

/**
 * Top bar of the Mayor's Command Center (Figma 282:2833). Every link, the profile menu included,
 * stays under /mayor so the Mayor never lands in the admin view.
 */
export function MayorTopNav() {
  return (
    <header className="relative z-40 flex h-top-nav shrink-0 items-center justify-between bg-navy px-8">
      <nav aria-label="Mayor" className="flex items-center gap-10">
        <Link to={MAYOR_ROUTES.dashboard} className="flex items-center" aria-label="SINAG Mayor's Command Center">
          <img src={logo} alt="" className="size-8.75 object-cover" />
          <span className="font-brand text-2xl leading-normal text-white">SINAG</span>
        </Link>
        <ul className="flex items-center gap-8">
          {MAYOR_TOP_NAV_LINKS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) => `${NAV_LINK_CLASS} ${isActive ? 'font-bold underline underline-offset-8' : ''}`}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <ProfileMenu routes={MAYOR_ROUTES} />
    </header>
  );
}
