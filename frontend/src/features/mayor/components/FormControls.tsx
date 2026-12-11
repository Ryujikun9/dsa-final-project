import { useId, type ReactNode } from 'react';

const BOX =
  'w-full rounded-nav border border-mayor-field-border bg-card px-control-x py-control-y font-heading text-input text-ink outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25';

interface FieldProps {
  label: string;
  className?: string;
  children: (id: string) => ReactNode;
}

/** Form Field (Figma 297:3159): 14px semibold label, 6px gap, then the input. */
export function Field({ label, className = '', children }: FieldProps) {
  const id = useId();
  return (
    <div className={`flex min-w-0 flex-col gap-field-label ${className}`}>
      <label htmlFor={id} className="font-heading text-subtitle font-semibold text-ink">
        {label}
      </label>
      {children(id)}
    </div>
  );
}

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  className?: string;
}

/** Dropdown Form Field with the design's ▾. */
export function SelectField({ label, value, onChange, options, className }: SelectFieldProps) {
  return (
    <Field label={label} className={className}>
      {(id) => (
        <span className="relative block">
          <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${BOX} cursor-pointer appearance-none truncate pr-9`}>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <span aria-hidden className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 font-heading text-caption font-bold text-navy">
            ▾
          </span>
        </span>
      )}
    </Field>
  );
}

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: 'text' | 'datetime-local';
  className?: string;
}

export function InputField({ label, value, onChange, placeholder, type = 'text', className }: TextFieldProps) {
  return (
    <Field label={label} className={className}>
      {(id) => (
        <input
          id={id}
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`${BOX} placeholder:text-muted`}
        />
      )}
    </Field>
  );
}

interface StepperProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
}

/** Quantity stepper (Figma 297:3186): − value + in one field. */
export function QuantityStepper({ label, value, onChange, min = 1 }: StepperProps) {
  const step = 'flex w-11 shrink-0 cursor-pointer items-center justify-center font-heading text-body font-bold text-navy disabled:cursor-not-allowed disabled:opacity-40';
  return (
    <Field label={label} className="w-42.5 shrink-0">
      {(id) => (
        <span className="flex h-11.5 items-stretch overflow-hidden rounded-nav border border-mayor-field-border bg-card">
          <button type="button" aria-label="Decrease quantity" className={step} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
            −
          </button>
          <input
            id={id}
            inputMode="numeric"
            value={value}
            onChange={(e) => {
              const next = Number.parseInt(e.target.value.replace(/\D/g, ''), 10);
              onChange(Number.isNaN(next) ? min : Math.max(min, next));
            }}
            className="w-0 min-w-0 flex-1 bg-transparent text-center font-heading text-body font-bold text-navy outline-none"
          />
          <button type="button" aria-label="Increase quantity" className={step} onClick={() => onChange(value + 1)}>
            +
          </button>
        </span>
      )}
    </Field>
  );
}
