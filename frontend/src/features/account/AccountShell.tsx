import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import { PageHeader } from '../../components/PageHeader';
import heroPhoto from '../../assets/auth/hero.png';
import { displayName, initials, type Profile } from '../auth/session';
import { ADMIN_ROUTES } from '../../routes';

const TAB = 'flex h-control-compact flex-1 items-center justify-center rounded-full type-button transition-colors';

/**
 * Frame shared by Edit Profile and Account Settings, built from the Sign In page's pieces:
 * the navy hero with the photo and badge on the left, and the white form panel on the right
 * with the same pill tabs, fields and navy button. Shown under the logged-in top bar.
 */
export function AccountShell({
  user,
  title,
  subtitle,
  children,
}: {
  user: Profile;
  /** Page header title and subtitle, shown in the band under the top bar. */
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <div className="flex items-start justify-center p-auth">
        <div className="flex w-full max-w-275 overflow-hidden rounded-2xl border border-auth-line bg-white shadow-raised">
          <aside className="relative w-100 shrink-0 overflow-hidden bg-navy">
            <img src={heroPhoto} alt="" className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-navy/80" />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-b from-auth-fade/0 to-auth-fade/85" />
            <div className="relative flex h-full min-h-150 flex-col justify-between gap-10 p-10 text-white">
              <div className="flex flex-col items-start gap-4">
                <span
                  aria-hidden
                  className="flex size-20 items-center justify-center rounded-full border-2 border-white/60 bg-white/12 font-heading text-3xl font-bold"
                >
                  {initials(user)}
                </span>
                <div className="flex min-w-0 max-w-full flex-col gap-1">
                  <p className="truncate font-heading text-2xl leading-tight font-bold">{displayName(user)}</p>
                  <p className="truncate type-subtitle text-white/75">{user.email}</p>
                </div>
              </div>
              <div className="flex flex-col items-start gap-4">
                <span className="rounded-full border border-white/35 bg-white/12 px-3.5 py-1.5 type-eyebrow text-white">
                  LGU • DRRMO OFFICIAL PORTAL
                </span>
                <p className="font-heading text-[32px] leading-[1.15] font-bold tracking-[-0.02em]">
                  Keep your account details up to date.
                </p>
              </div>
            </div>
          </aside>
          <div className="min-w-0 flex-1 px-auth py-10">
            <div className="mx-auto flex w-full max-w-auth-signup flex-col gap-form-row">
              <nav aria-label="Account pages" className="flex w-full rounded-full border border-auth-line bg-auth-tabs p-1">
                {[
                  { to: ADMIN_ROUTES.editProfile, label: 'Edit Profile' },
                  { to: ADMIN_ROUTES.accountSettings, label: 'Account Settings' },
                ].map((tab) => (
                  <NavLink
                    key={tab.to}
                    to={tab.to}
                    replace
                    className={({ isActive }) =>
                      `${TAB} ${isActive ? 'bg-navy font-bold text-white' : 'text-auth-muted hover:text-ink'}`
                    }
                  >
                    {tab.label}
                  </NavLink>
                ))}
              </nav>
              {children}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/** Green confirmation or red error banner, in the Sign In page's notice style. */
export function Notice({ tone, children }: { tone: 'success' | 'error'; children: ReactNode }) {
  return tone === 'success' ? (
    <p role="status" className="rounded-lg border border-success/30 bg-success/10 px-row-x py-row-y type-subtitle text-success-deep">
      {children}
    </p>
  ) : (
    <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-row-x py-row-y type-subtitle text-danger">
      {children}
    </p>
  );
}

/** Outlined companion to the navy PrimaryButton (Cancel / Discard). */
export function SecondaryButton({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-control w-full cursor-pointer items-center justify-center rounded-lg border border-auth-input bg-white type-button text-ink transition-colors hover:bg-auth-tabs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}
