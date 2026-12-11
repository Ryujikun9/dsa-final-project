import { useState, type FormEvent } from 'react';
import { AuthHeading } from '../auth/components/AuthChrome';
import { DateInput, PrimaryButton, TextInput, VulnerableSectors } from '../auth/components/AuthFields';
import { saveProfile, useSession, type Profile } from '../auth/session';
import { isEmail, isPhMobile } from '../auth/validation';
import { AccountShell, Notice, SecondaryButton } from './AccountShell';

type ProfileErrors = Partial<Record<keyof Profile, string>>;

/** Same rules as the Registration form's personal information. */
function profileErrors(profile: Profile): ProfileErrors {
  const errors: ProfileErrors = {};
  if (!profile.firstName.trim()) errors.firstName = 'Required.';
  if (!profile.lastName.trim()) errors.lastName = 'Required.';
  if (!profile.email.trim()) errors.email = 'Enter your email.';
  else if (!isEmail(profile.email)) errors.email = 'Enter a valid email address.';
  if (!profile.birthday) errors.birthday = 'Enter your birthday.';
  if (!profile.contact.trim()) errors.contact = 'Enter your contact number.';
  else if (!isPhMobile(profile.contact)) errors.contact = 'Use a PH mobile number, e.g. 0912 345 6789.';
  if (!profile.address.trim()) errors.address = 'Enter your address.';
  return errors;
}

const trimmed = (profile: Profile): Profile => ({
  ...profile,
  firstName: profile.firstName.trim(),
  middleName: profile.middleName.trim(),
  lastName: profile.lastName.trim(),
  email: profile.email.trim(),
  contact: profile.contact.trim(),
  address: profile.address.trim(),
});

type Status = { tone: 'success' | 'error'; text: string } | null;

/** Edit Profile, from the profile menu: the Registration form's personal fields, prefilled and saved to the session. */
export function EditProfilePage() {
  const session = useSession();
  if (!session) return null;
  return <EditProfileForm saved={session.user} />;
}

function EditProfileForm({ saved }: { saved: Profile }) {
  const [profile, setProfile] = useState<Profile>(saved);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [status, setStatus] = useState<Status>(null);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(trimmed(profile)) !== JSON.stringify(saved);

  const set = <K extends keyof Profile>(key: K) => (value: Profile[K]) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
    setStatus(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next = profileErrors(profile);
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setStatus({ tone: 'error', text: 'Some details need fixing. Check the fields marked in red.' });
      return;
    }
    if (!dirty) {
      setStatus({ tone: 'success', text: 'Nothing to save. Your profile is already up to date.' });
      return;
    }
    setSaving(true);
    try {
      const clean = trimmed(profile);
      await saveProfile(clean);
      setProfile(clean);
      setStatus({ tone: 'success', text: 'Profile saved. Your changes are now on your account.' });
    } catch (error) {
      setStatus({ tone: 'error', text: error instanceof Error ? error.message : 'Your profile could not be saved. Try again.' });
    } finally {
      setSaving(false);
    }
  };

  const discard = () => {
    setProfile(saved);
    setErrors({});
    setStatus(null);
  };

  return (
    <AccountShell user={saved}>
      <form noValidate onSubmit={(event) => void submit(event)} className="flex w-full flex-col gap-form-row">
        <AuthHeading title="Edit your profile" subtitle="Update the details responders and the DRRMO see on your account" />
        {status && <Notice tone={status.tone}>{status.text}</Notice>}

        <h2 className="type-card-title">Personal information</h2>
        <div className="flex gap-form-col">
          <TextInput label="First name" placeholder="Juan" autoComplete="given-name" value={profile.firstName} onChange={set('firstName')} error={errors.firstName} className="flex-1" />
          <TextInput label="Middle name" placeholder="Santos" autoComplete="additional-name" value={profile.middleName} onChange={set('middleName')} className="flex-1" />
          <TextInput label="Last name" placeholder="Dela Cruz" autoComplete="family-name" value={profile.lastName} onChange={set('lastName')} error={errors.lastName} className="flex-1" />
        </div>
        <div className="flex flex-col gap-1">
          <TextInput label="Email" type="email" autoComplete="email" placeholder="j.delacruz@tabaco.gov.ph" value={profile.email} onChange={set('email')} error={errors.email} />
          <p className="type-caption text-auth-muted">You sign in with this email.</p>
        </div>
        <div className="flex gap-form-col">
          <DateInput label="Birthday" value={profile.birthday} onChange={set('birthday')} error={errors.birthday} className="flex-1" />
          <TextInput label="Contact number" type="tel" autoComplete="tel" placeholder="+63 912 345 6789" value={profile.contact} onChange={set('contact')} error={errors.contact} className="flex-1" />
        </div>
        <TextInput label="Address" autoComplete="street-address" placeholder="House no., street, barangay, city, province" value={profile.address} onChange={set('address')} error={errors.address} />
        <VulnerableSectors value={profile.sectors} onChange={set('sectors')} />

        <div className="flex gap-form-col">
          <div className="flex-1">
            <SecondaryButton onClick={discard} disabled={!dirty || saving}>
              Discard Changes
            </SecondaryButton>
          </div>
          <div className="flex-1">
            <PrimaryButton>{saving ? 'Saving…' : 'Save Changes'}</PrimaryButton>
          </div>
        </div>
      </form>
    </AccountShell>
  );
}
