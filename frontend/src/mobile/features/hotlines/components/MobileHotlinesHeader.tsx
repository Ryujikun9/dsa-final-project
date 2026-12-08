import phoneIcon from '../../../../assets/hotlines/phone-banner.svg';
import searchIcon from '../../../../assets/hotlines/search.png';

interface MobileHotlinesHeaderProps {
  query: string;
  onSearch: (query: string) => void;
}

/** Navy banner with the title and the hotline search, like the desktop Hotlines header. */
export function MobileHotlinesHeader({ query, onSearch }: MobileHotlinesHeaderProps) {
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
      <label className="mt-3 flex h-mobile-search-h items-center gap-2.5 rounded-panel bg-white px-4">
        <img src={searchIcon} alt="" className="size-5" />
        <input
          type="search"
          value={query}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search hotline…"
          aria-label="Search hotlines"
          className="min-w-0 flex-1 bg-transparent text-base text-black outline-none placeholder:text-muted"
        />
      </label>
    </header>
  );
}
