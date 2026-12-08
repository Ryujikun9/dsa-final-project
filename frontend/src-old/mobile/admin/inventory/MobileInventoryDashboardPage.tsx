import { INVENTORY_ACTIVITY, INVENTORY_ALERT, OVERVIEW_STATS } from '../../../data/admin/inventory';
import { MobileLogCard } from './components/MobileLogCard';
import { MobileLowStockBanner } from './components/MobileLowStockBanner';
import { MobileScreenHeading } from './components/MobileScreenHeading';
import { MobileStockCard } from './components/MobileStockCard';

/** Inventory - Dashboard on mobile (Figma Mobile · Dashboard 1733:17929). Same data as desktop. */
export function MobileInventoryDashboardPage() {
  return (
    <>
      <MobileScreenHeading eyebrow="OVERVIEW" title="Good day, Admin!" subtitle="Status of relief supplies" />
      <ul className="grid grid-cols-2 gap-2">
        {OVERVIEW_STATS.map((stat) => (
          <li key={stat.key} className="flex flex-col gap-1.25 rounded-[14px] border border-mobile-tab-border bg-white p-2.5">
            <p className="text-inv-xs font-semibold text-mobile-tab-text">{stat.label}</p>
            <p className="flex items-center gap-0.5">
              <span className="flex-1 text-inv-stat font-bold tracking-[-0.7px] text-inv-ink tabular-nums">{stat.value}</span>
              <img src={stat.illustration} alt="" className="h-7.5 w-8.5 object-contain" />
            </p>
            <p className={`text-inv-2xs font-semibold ${MOBILE_NOTE[stat.key]}`}>
              {stat.trendUp && '↑ '}
              {stat.note}
            </p>
          </li>
        ))}
      </ul>
      <MobileStockCard />
      <section aria-labelledby="inv-live-title" className="flex flex-col gap-2">
        <div className="flex flex-col gap-0.75">
          <h2 id="inv-live-title" className="text-inv-heading font-bold text-inv-ink">
            Live activity
          </h2>
          <p className="text-inv-xs text-mobile-tab-text">Urgent Alerts &amp; Recent Stock Logs</p>
        </div>
        <MobileLowStockBanner title={INVENTORY_ALERT.title} detail={INVENTORY_ALERT.detail} />
        {INVENTORY_ACTIVITY.map((activity) => (
          <MobileLogCard key={activity.id} activity={activity} />
        ))}
      </section>
    </>
  );
}

/** Note colours from the mobile frame (they differ from desktop). */
const MOBILE_NOTE: Record<(typeof OVERVIEW_STATS)[number]['key'], string> = {
  ready: 'text-mobile-tab-text',
  total: 'text-inv-in-ink',
  'low-stock': 'text-inv-low-ink',
  deployed: 'text-inv-link',
};
