interface LabeledDetailProps {
  icon: string;
  label: string;
  value: string;
  valueClass: string;
  className?: string;
}

/** 45px icon with a grey caption and a large value (location, date & time observed). */
export function LabeledDetail({ icon, label, value, valueClass, className = '' }: LabeledDetailProps) {
  return (
    <div className={`flex items-start gap-2 ${className}`}>
      <img src={icon} alt="" className="mt-1.5 size-11.25 shrink-0" />
      <div className="flex flex-col gap-1.5 leading-normal">
        <span className="text-body font-bold text-review-caption uppercase">{label}</span>
        <span className={`type-row-title font-bold ${valueClass}`}>{value}</span>
      </div>
    </div>
  );
}
