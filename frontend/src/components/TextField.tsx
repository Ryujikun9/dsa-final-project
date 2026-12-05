type TextFieldVariant = 'inset' | 'raised';

interface TextFieldProps {
  label: string;
  /** Adds " *" to the label. */
  required?: boolean;
  icon?: string;
  iconClass?: string;
  placeholder: string;
  /** inset: step 01 fields (bold label, inset well). raised: step 03.2 fields (medium label, white raised box). */
  variant?: TextFieldVariant;
  /** Raised variant only: height, radius and left padding of the box. */
  boxClass?: string;
  className?: string;
}

const LABEL: Record<TextFieldVariant, string> = {
  inset: 'mb-3.25 text-lg font-bold',
  raised: 'mb-1.5 text-lg leading-tight font-medium',
};

/** Static form field from the Figma frames: label, box, icon and placeholder text. Not editable yet. */
export function TextField({
  label,
  required,
  icon,
  iconClass = 'size-6.25',
  placeholder,
  variant = 'inset',
  boxClass = 'h-15.5 rounded-card pl-5',
  className = '',
}: TextFieldProps) {
  const box =
    variant === 'inset'
      ? 'h-14.25 gap-3.5 rounded-pill border border-field-border bg-white pl-4.25 shadow-field'
      : `gap-4 bg-white shadow-raised ${boxClass}`;

  return (
    <div className={`flex flex-col ${className}`}>
      <span className={`text-navy ${LABEL[variant]}`}>
        {label}
        {required && ' *'}
      </span>
      <div className={`flex items-center ${box}`}>
        {variant === 'inset' ? (
          <span className="flex w-7 shrink-0 justify-center">{icon && <img src={icon} alt="" className={iconClass} />}</span>
        ) : (
          icon && <img src={icon} alt="" className={`shrink-0 ${iconClass}`} />
        )}
        <span className="truncate pr-5 text-lg text-placeholder">{placeholder}</span>
      </div>
    </div>
  );
}
