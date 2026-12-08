import { INVENTORY_STATS } from '../../../data/admin/dashboard';

/** Total Items / Ready Bundles / Low Stock Alert / Deployed tiles (Figma Inventory stats, 1755:12539). */
export function MobileInventoryTiles() {
  return (
    <ul className="grid grid-cols-2 gap-4">
      {INVENTORY_STATS.map((stat) => (
        <li
          key={stat.key}
          className="flex min-h-19.5 items-center gap-2.5 overflow-hidden rounded-card border border-black/4 bg-white py-3.5 pr-2.5 pl-3 text-ink shadow-card"
        >
          <img src={stat.illustration} alt="" className="size-12 shrink-0" />
          <div className="flex min-w-0 flex-col gap-0.5 font-bold">
            <span className="text-inv-sm leading-4.5">{stat.label}</span>
            <span className="text-[26px] leading-[1.1] tabular-nums">{stat.value}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
