interface MobileTextFieldProps {
  label: string;
  icon: string;
  iconClass: string;
  placeholder: string;
  className?: string;
}

/** Static form field (label, inset box, icon and placeholder), like the desktop step 01 fields. */
export function MobileTextField({ label, icon, iconClass, placeholder, className = '' }: MobileTextFieldProps) {
  return (
    <div className={`flex flex-col ${className}`}>
      <span className="mb-2.5 text-mobile-field-label font-bold text-navy">{label} *</span>
      <div className="flex h-mobile-field items-center gap-2 rounded-mobile-field border border-field-border bg-white pl-3 shadow-field">
        <span className="flex w-7 shrink-0 justify-center">
          <img src={icon} alt="" className={iconClass} />
        </span>
        <span className="truncate pr-2 text-mobile-field text-placeholder">{placeholder}</span>
      </div>
    </div>
  );
}
