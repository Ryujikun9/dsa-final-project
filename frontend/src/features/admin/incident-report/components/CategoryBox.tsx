import type { CategoryChoice } from '../../../../data/incidentReport';

/** "Incident category" box: caption over the category icon and name (Figma 1516:11865). */
export function CategoryBox({ category }: { category: CategoryChoice }) {
  return (
    <div className="flex h-33 w-review-box flex-col items-center rounded-search border border-review-box-border bg-review-box pt-4.5">
      <span className="text-base leading-normal font-extrabold text-review-label">INCIDENT CATEGORY</span>
      <span className="mt-4.5 flex items-center gap-5.5">
        <img src={category.icon} alt="" className="size-10" />
        <span className="text-form-title leading-normal font-black text-ink-soft">{category.label}</span>
      </span>
    </div>
  );
}
