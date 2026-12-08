interface MobileRaisedFieldProps {
  label: string;
  icon: string;
  iconClass: string;
  placeholder: string;
  /** Height, radius and left padding of the white box. */
  boxClass: string;
  /** Gap between the label and the box. */
  labelClass: string;
  className?: string;
}

/** Static raised field on step 03.2 (medium label, white raised box), like the desktop raised TextField. */
export function MobileRaisedField({
  label,
  icon,
  iconClass,
  placeholder,
  boxClass,
  labelClass,
  className = '',
}: MobileRaisedFieldProps) {
  return (
    <div className={`flex flex-col ${className}`}>
      <span className={`text-mobile-field font-medium text-navy ${labelClass}`}>{label}</span>
      <div className={`flex items-center bg-white shadow-raised ${boxClass}`}>
        <img src={icon} alt="" className={`shrink-0 ${iconClass}`} />
        <span className="truncate pr-3 text-mobile-field text-placeholder">{placeholder}</span>
      </div>
    </div>
  );
}
