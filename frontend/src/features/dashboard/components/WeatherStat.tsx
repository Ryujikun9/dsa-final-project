interface WeatherStatProps {
  label: string;
  value: string;
  unit: string;
}

export function WeatherStat({ label, value, unit }: WeatherStatProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-base font-medium tracking-stat text-surface uppercase">{label}</span>
      <span className="flex items-baseline gap-0.5 whitespace-nowrap">
        <span className="text-4xl font-medium text-card">{value}</span>
        <span className="text-label text-surface">{unit}</span>
      </span>
    </div>
  );
}
