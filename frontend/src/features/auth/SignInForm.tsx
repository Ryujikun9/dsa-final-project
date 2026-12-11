import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { ADMIN_ROUTES, ROUTES } from '../../routes';
import { AuthCheckbox, PasswordInput, PrimaryButton, TextInput } from './components/AuthFields';
import { AuthHeading, SwitchLink } from './components/AuthChrome';
import { signIn } from './session';
import { isEmail } from './validation';

interface SignInErrors {
  email?: string;
  password?: string;
}

/**
 * SINAG / Sign In form (Figma 259:2352).
 * The backend has no accounts yet, so a filled-in form starts a session (see session.ts) and
 * opens the logged-in view, or the logged-in page that sent the visitor here.
 */
export function SignInForm({ notice }: { notice?: string }) {
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [errors, setErrors] = useState<SignInErrors>({});

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: SignInErrors = {};
    if (!email.trim()) next.email = 'Enter your email.';
    else if (!isEmail(email)) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    signIn(email);
    void navigate(from ?? ADMIN_ROUTES.dashboard, { replace: true });
  };

  return (
    <form noValidate onSubmit={submit} className="flex w-full flex-col gap-form-row">
      <AuthHeading title="Sign in to SINAG" subtitle="Enter your official DRRMO credentials to continue" />
      {notice && (
        <p role="status" className="rounded-lg border border-success/30 bg-success/10 px-row-x py-row-y type-subtitle text-success-deep">
          {notice}
        </p>
      )}
      <TextInput
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="j.delacruz@tabaco.gov.ph"
        value={email}
        onChange={setEmail}
        error={errors.email}
      />
      <PasswordInput
        label="Password"
        autoComplete="current-password"
        placeholder="Enter your password"
        value={password}
        onChange={setPassword}
        error={errors.password}
      />
      <div className="flex items-center justify-between">
        <AuthCheckbox checked={remember} onChange={setRemember} size="md" className="items-center">
          Remember me
        </AuthCheckbox>
        <button
          type="button"
          aria-expanded={showReset}
          onClick={() => setShowReset((prev) => !prev)}
          className="cursor-pointer type-subtitle font-medium text-ink underline decoration-from-font underline-offset-2 hover:opacity-80"
        >
          Forgot password?
        </button>
      </div>
      {/* No password reset flow on the backend yet. */}
      {showReset && (
        <p className="type-caption text-auth-muted">
          Contact your barangay DRRM office to reset your password.
        </p>
      )}
      <PrimaryButton>Sign In</PrimaryButton>
      <SwitchLink prompt="Don't have an account?" label="Register" to={ROUTES.register} />
    </form>
  );
}
