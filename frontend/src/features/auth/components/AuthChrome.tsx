import { Link, NavLink } from 'react-router';
import heroPhoto from '../../../assets/auth/hero.png';
import logo from '../../../assets/auth/logo.png';
import { ROUTES } from '../../../routes';

/**
 * Left half of the Sign In and Registration frames: the hero photo under a navy overlay and
 * bottom fade, the SINAG DRRM brand, and the portal badge and headline. Pinned while the form scrolls.
 */
export function AuthHero() {
  return (
    <aside className="relative h-full min-w-0 flex-1 overflow-hidden bg-navy">
      <img src={heroPhoto} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-navy/80" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-b from-auth-fade/0 to-auth-fade/85" />

      <div className="absolute top-16 left-18 flex items-center gap-4">
        {/* Not in Figma: back to the home page, beside the logo. */}
        <Link
          to={ROUTES.dashboard}
          aria-label="Back to home"
          className="flex size-10 items-center justify-center rounded-full border border-white/35 bg-white/12 text-white transition-colors hover:bg-white/24 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <svg aria-hidden viewBox="0 0 18 18" fill="none" className="size-5.5">
            <path d="M15 9H3.5M8.5 4L3.5 9L8.5 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <Link to={ROUTES.dashboard} className="flex items-center gap-3 text-white" aria-label="SINAG home">
          <img src={logo} alt="" className="size-12 object-contain" />
          <span className="flex flex-col font-heading">
            <span className="text-[28px] leading-[normal] font-bold">SINAG</span>
            <span className="text-[13px] leading-[normal] font-medium opacity-75">DRRM</span>
          </span>
        </Link>
      </div>

      <div className="absolute bottom-22 left-18 flex flex-col items-start gap-5">
        <span className="rounded-full border border-white/35 bg-white/12 px-3.5 py-1.5 font-heading text-xs font-semibold tracking-[0.48px] text-white">
          LGU • DRRMO OFFICIAL PORTAL
        </span>
        <p className="w-160 font-heading text-[52px] leading-[1.1] font-bold text-white">
          Guiding Communities Through Every Disaster.
        </p>
      </div>
    </aside>
  );
}

const TAB = 'flex h-10 flex-1 items-center justify-center rounded-full font-heading text-[15px] transition-colors';

/** Sign In / Register pill tabs at the top of the form panel. */
export function AuthTabs() {
  return (
    <nav aria-label="Account" className="flex w-full rounded-full border border-auth-line bg-auth-tabs p-1">
      {[
        { to: ROUTES.signIn, label: 'Sign In' },
        { to: ROUTES.register, label: 'Register' },
      ].map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          replace
          className={({ isActive }) =>
            `${TAB} ${isActive ? 'bg-navy font-semibold text-white' : 'font-medium text-auth-muted hover:text-ink'}`
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}

/** Centered 28px title and grey subtitle under the tabs (with the 6px spacer above it). */
export function AuthHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mt-1.5 flex flex-col items-center gap-1.5 text-center font-heading">
      <h1 className="text-[28px] leading-[normal] font-bold text-ink">{title}</h1>
      <p className="text-sm text-auth-muted">{subtitle}</p>
    </div>
  );
}

/** "Don't have an account? Register" line under the primary button. */
export function SwitchLink({ prompt, label, to }: { prompt: string; label: string; to: string }) {
  return (
    <p className="flex justify-center gap-1 font-heading text-sm">
      <span className="text-auth-muted">{prompt}</span>
      <Link to={to} replace className="font-semibold text-ink underline decoration-from-font underline-offset-2 hover:opacity-80">
        {label}
      </Link>
    </p>
  );
}
