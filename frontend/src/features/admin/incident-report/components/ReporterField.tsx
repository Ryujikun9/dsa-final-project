interface ReporterFieldProps {
  icon: string;
  /** Icon size from Figma. */
  iconClass: string;
  label: string;
  value: string;
  className?: string;
}

/** Icon in a light-blue circle with a caption and value (Full name, Affiliation/Role, Mobile number). */
export function ReporterField({ icon, iconClass, label, value, className = '' }: ReporterFieldProps) {
  return (
    <div className={`flex items-start gap-3.5 ${className}`}>
      <span className="flex size-13.75 shrink-0 items-center justify-center rounded-full bg-review-icon-bg">
        <img src={icon} alt="" className={iconClass} />
      </span>
      <div className="flex flex-col gap-0.75 leading-normal font-bold">
        <span className="text-body text-review-label uppercase">{label}</span>
        <span className="text-body text-ticket-ink">{value}</span>
      </div>
    </div>
  );
}
