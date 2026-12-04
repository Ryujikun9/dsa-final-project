/** "+ Trapped Individuals" style tag on step 03.3 (static for now). */
export function HazardTag({ label }: { label: string }) {
  return (
    <span className="flex h-10.25 w-hazard-tag items-center justify-center rounded-search border border-outline bg-white text-label font-extrabold text-black shadow-raised">
      + {label}
    </span>
  );
}
