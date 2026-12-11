import { useId, useState, type ChangeEvent, type ReactNode } from 'react';
import calendarIcon from '../../../assets/auth/calendar.svg';
import checkboxIcon from '../../../assets/auth/checkbox.svg';
import chevronDownIcon from '../../../assets/auth/chevron-down.svg';
import eyeIcon from '../../../assets/auth/eye.svg';
import uploadIcon from '../../../assets/auth/upload.svg';

/** Input box of the Auth/Field component (Figma 259:2344): 46px tall, slate border, 8px radius. */
const BOX =
  'flex h-11.5 w-full items-center gap-2 rounded-lg border bg-white px-3.5 font-heading text-sm text-ink transition-colors focus-within:border-navy focus-within:ring-2 focus-within:ring-navy/15';
const CONTROL = 'min-w-0 flex-1 bg-transparent outline-none placeholder:text-auth-placeholder';

interface FieldProps {
  label: string;
  error?: string;
  children: (id: string) => ReactNode;
  className?: string;
}

/** Auth/Field: label above a 46px input box, with an error line below when the value is not accepted. */
export function Field({ label, error, children, className = '' }: FieldProps) {
  const id = useId();
  return (
    <div className={`flex min-w-0 flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="font-heading text-[13px] font-medium text-ink">
        {label}
      </label>
      {children(id)}
      {error && <p className="-mt-1 font-heading text-xs text-danger">{error}</p>}
    </div>
  );
}

const boxBorder = (error?: string) => (error ? 'border-danger' : 'border-auth-input');

interface TextInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: 'text' | 'email' | 'tel';
  autoComplete?: string;
  error?: string;
  className?: string;
}

export function TextInput({ label, value, onChange, placeholder, type = 'text', autoComplete, error, className }: TextInputProps) {
  return (
    <Field label={label} error={error} className={className}>
      {(id) => (
        <div className={`${BOX} ${boxBorder(error)}`}>
          <input
            id={id}
            type={type}
            value={value}
            placeholder={placeholder}
            autoComplete={autoComplete}
            aria-invalid={error ? true : undefined}
            onChange={(event) => onChange(event.target.value)}
            className={CONTROL}
          />
        </div>
      )}
    </Field>
  );
}

/** Password field with the eye icon, which shows or hides what was typed. */
export function PasswordInput({
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
}: Omit<TextInputProps, 'type' | 'className'>) {
  const [visible, setVisible] = useState(false);
  return (
    <Field label={label} error={error}>
      {(id) => (
        <div className={`${BOX} ${boxBorder(error)}`}>
          <input
            id={id}
            type={visible ? 'text' : 'password'}
            value={value}
            placeholder={placeholder}
            autoComplete={autoComplete}
            aria-invalid={error ? true : undefined}
            onChange={(event) => onChange(event.target.value)}
            className={CONTROL}
          />
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            className={`relative shrink-0 cursor-pointer rounded-sm transition-opacity hover:opacity-70 ${visible ? 'opacity-100' : ''}`}
          >
            <img src={eyeIcon} alt="" className="size-5" />
            {visible && (
              <span aria-hidden className="absolute top-1/2 left-0 h-[1.5px] w-5 -translate-y-1/2 -rotate-45 bg-auth-muted" />
            )}
          </button>
        </div>
      )}
    </Field>
  );
}

/** Latest date a birthday can be (computed once when the page loads). */
const TODAY = new Date().toISOString().slice(0, 10);

/** Birthday field: a native date picker behind the Figma calendar icon. */
export function DateInput({ label, value, onChange, error, className }: Omit<TextInputProps, 'type' | 'placeholder'>) {
  return (
    <Field label={label} error={error} className={className}>
      {(id) => (
        <div className={`${BOX} ${boxBorder(error)} relative`}>
          <input
            id={id}
            type="date"
            value={value}
            max={TODAY}
            aria-invalid={error ? true : undefined}
            onChange={(event) => onChange(event.target.value)}
            className={`${CONTROL} ${value ? '' : 'text-auth-placeholder'} [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-3.5 [&::-webkit-calendar-picker-indicator]:size-5 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0`}
          />
          <img src={calendarIcon} alt="" className="pointer-events-none size-5 shrink-0" />
        </div>
      )}
    </Field>
  );
}

interface SelectInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  placeholder?: string;
  error?: string;
  className?: string;
}

/** Dropdown field with the Figma chevron. */
export function SelectInput({ label, value, onChange, options, placeholder, error, className }: SelectInputProps) {
  return (
    <Field label={label} error={error} className={className}>
      {(id) => (
        <div className={`${BOX} ${boxBorder(error)} relative`}>
          <select
            id={id}
            value={value}
            aria-invalid={error ? true : undefined}
            onChange={(event) => onChange(event.target.value)}
            className={`${CONTROL} h-full cursor-pointer appearance-none pr-7 ${value === '' ? 'text-auth-placeholder' : ''}`}
          >
            {placeholder !== undefined && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value} className="text-ink">
                {option.label}
              </option>
            ))}
          </select>
          <img src={chevronDownIcon} alt="" className="pointer-events-none absolute right-3.5 size-5" />
        </div>
      )}
    </Field>
  );
}

interface AuthCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  /** Icon/Checkbox is 20px beside "Remember me" and 18px in the registration form. */
  size?: 'md' | 'sm';
  className?: string;
  textClassName?: string;
}

/** Icon/Checkbox with its label. Unchecked shows the Figma box; checked fills navy with a tick. */
export function AuthCheckbox({ checked, onChange, children, size = 'sm', className = '', textClassName = '' }: AuthCheckboxProps) {
  const box = size === 'md' ? 'size-5' : 'size-4.5';
  return (
    <label className={`flex cursor-pointer gap-2 ${className}`}>
      <span className={`relative shrink-0 ${box}`}>
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer absolute inset-0 size-full cursor-pointer appearance-none rounded-[5px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        />
        <img src={checkboxIcon} alt="" className={`pointer-events-none absolute inset-0 ${box} peer-checked:hidden`} />
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          className={`pointer-events-none absolute inset-0 hidden ${box} peer-checked:block`}
        >
          <rect x="1.5" y="1.5" width="17" height="17" rx="4" fill="var(--color-navy)" />
          <path d="M6 10.2 8.7 13 14 7.2" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className={`font-heading text-ink ${textClassName}`}>{children}</span>
    </label>
  );
}

interface IdUploadProps {
  title: string;
  hint?: string;
  file: File | null;
  onChange: (file: File | null) => void;
  error?: string;
  className?: string;
}

const MAX_ID_BYTES = 5 * 1024 * 1024;

/** Auth/ID upload: dashed drop box that takes one JPG or PNG up to 5 MB. */
export function IdUpload({ title, hint = 'JPG or PNG, up to 5 MB', file, onChange, error, className = '' }: IdUploadProps) {
  const [tooBig, setTooBig] = useState(false);
  const shownError = tooBig ? 'That file is over 5 MB.' : error;

  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0] ?? null;
    event.target.value = '';
    if (!chosen) return;
    const over = chosen.size > MAX_ID_BYTES;
    setTooBig(over);
    onChange(over ? null : chosen);
  };

  return (
    <div className={`flex min-w-0 flex-col gap-1 ${className}`}>
      <label
        className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[10px] border-[1.2px] border-dashed px-3 py-4.5 text-center transition-colors hover:bg-auth-tabs focus-within:ring-2 focus-within:ring-navy/15 ${
          file ? 'border-navy bg-white' : shownError ? 'border-danger bg-field-fill' : 'border-auth-placeholder bg-field-fill'
        }`}
      >
        <input type="file" accept="image/png,image/jpeg" onChange={pick} className="sr-only" />
        <img src={uploadIcon} alt="" className="size-6" />
        <span className="max-w-full truncate font-heading text-[13px] font-semibold text-ink">{file ? file.name : title}</span>
        <span className="font-heading text-xs text-auth-muted">{file ? 'Click to replace' : hint}</span>
      </label>
      {shownError && <p className="font-heading text-xs text-danger">{shownError}</p>}
    </div>
  );
}

export type VulnerableSector = 'child' | 'senior' | 'pwd' | 'pregnant';

const SECTORS: readonly { id: VulnerableSector; label: string }[] = [
  { id: 'child', label: 'Child (below 18)' },
  { id: 'senior', label: 'Senior citizen (60+)' },
  { id: 'pwd', label: 'PWD' },
  { id: 'pregnant', label: 'Pregnant' },
];

/** Auth/Vulnerable sectors: "Check all that apply" grid of four checkboxes. */
export function VulnerableSectors({
  value,
  onChange,
}: {
  value: readonly VulnerableSector[];
  onChange: (value: VulnerableSector[]) => void;
}) {
  const labelId = useId();
  const toggle = (id: VulnerableSector, on: boolean) =>
    onChange(on ? [...value, id] : value.filter((sector) => sector !== id));

  return (
    <div role="group" aria-labelledby={labelId} className="flex w-full flex-col gap-2.5">
      <div className="flex flex-col gap-0.5">
        <span id={labelId} className="font-heading text-[13px] font-medium text-ink">
          Vulnerable sector
        </span>
        <span className="font-heading text-xs text-auth-muted">Check all that apply</span>
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-2.5">
        {SECTORS.map((sector) => (
          <AuthCheckbox
            key={sector.id}
            checked={value.includes(sector.id)}
            onChange={(on) => toggle(sector.id, on)}
            className="w-45 items-center"
            textClassName="text-[13px]"
          >
            {sector.label}
          </AuthCheckbox>
        ))}
      </div>
    </div>
  );
}

/** Divider, bold section title and grey note ("Valid ID", "Household"). */
export function FormSection({ title, note }: { title: string; note: string }) {
  return (
    <div className="flex w-full flex-col gap-0.5 pt-2.5">
      <div className="mb-2.5 h-px w-full bg-auth-line" />
      <h3 className="font-heading text-base font-bold text-ink">{title}</h3>
      <p className="font-heading text-[13px] leading-[1.4] text-auth-muted">{note}</p>
    </div>
  );
}

/** Auth/Primary button: full-width navy, 48px tall. */
export function PrimaryButton({ children }: { children: ReactNode }) {
  return (
    <button
      type="submit"
      className="flex h-12 w-full cursor-pointer items-center justify-center rounded-lg bg-navy font-heading text-[15px] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
    >
      {children}
    </button>
  );
}
