import phoneIcon from '../../../../assets/hotlines/phone-banner.svg';
import searchIcon from '../../../../assets/hotlines/search.png';

/** Navy banner with the title and a static search box, like the desktop Hotlines header. */
export function MobileHotlinesHeader() {
  return (
    <header className="flex h-mobile-hotlines-header flex-col rounded-aid bg-navy px-3 pt-4.75">
      <div className="flex items-center gap-2.5">
        <span className="flex size-mobile-hotlines-phone shrink-0 items-center justify-center rounded-full bg-white">
          <img src={phoneIcon} alt="" className="h-14.25 w-14" />
        </span>
        <div className="flex flex-col">
          <h1 className="text-mobile-hotlines-title font-extrabold tracking-mobile-hotlines-title text-white">
            Emergency Hotlines
          </h1>
          <p className="text-mobile-field text-mobile-mist">Tap the green button to call.</p>
        </div>
      </div>
      {/* TODO(unconnected): hotline search has no prototype action yet, same as desktop. */}
      <div className="mt-3 flex h-mobile-search-h items-center gap-2.5 rounded-panel bg-white px-4">
        <img src={searchIcon} alt="" className="size-5" />
        <span className="text-base text-muted">Search hotline…</span>
      </div>
    </header>
  );
}
