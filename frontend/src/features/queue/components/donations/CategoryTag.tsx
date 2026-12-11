import type { DonationCategory } from '../../../../data/queue';

/** Green category tag on a View All Goods item card (FOOD, HYGIENE, SHELTER, WATER, MEDICAL). */
export function CategoryTag({ category }: { category: DonationCategory }) {
  return (
    <span className="inline-flex h-6.25 items-center rounded-chip bg-category-tag px-2.5 text-subtitle font-bold tracking-wider text-category-tag-ink">
      {category}
    </span>
  );
}
