interface BundleContentRowProps {
  name: string;
  perBundle: number;
  unit: string;
}

/** One checked item in "Bundle contents": name and quantity per bundle. */
export function BundleContentRow({ name, perBundle, unit }: BundleContentRowProps) {
  return (
    <li className="flex h-9 items-center rounded-nav bg-field-fill pr-2 pl-3 text-label font-bold text-navy">
      <span className="flex-1">{name}</span>
      <span className="w-18 text-center">{perBundle}</span>
      <span className="w-27.5 text-xs font-normal text-catalog-ink">{unit} / bundle</span>
    </li>
  );
}
