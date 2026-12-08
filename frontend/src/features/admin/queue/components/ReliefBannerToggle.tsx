import { setReliefBannerActive, useReliefBannerActive } from '../../../../lib/reliefBanner';

/**
 * "Activate Relief Goods Banner" (Figma 1921:22336). The dot is red while the banner is off and
 * turns green when it is on; on, the main dashboards show Register Now until someone requests relief goods, then Now Serving.
 */
export function ReliefBannerToggle() {
  const active = useReliefBannerActive();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      onClick={() => setReliefBannerActive(!active)}
      className="relative flex h-13.5 w-93.25 shrink-0 cursor-pointer items-center justify-center rounded-[20px] bg-ink pl-7 text-aq-toggle whitespace-nowrap font-bold text-white transition hover:brightness-125"
    >
      <span aria-hidden className={`absolute top-4 left-3.5 size-5.25 rounded-full transition-colors ${active ? 'bg-success' : 'bg-danger'}`} />
      <span>Activate Relief Goods Banner</span>
    </button>
  );
}
