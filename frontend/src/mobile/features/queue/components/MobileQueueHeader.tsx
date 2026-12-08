import searchIcon from '../../../../assets/hotlines/search.png';
import boxIcon from '../../../../assets/queue/relief-box.svg';

/** Navy "Relief Goods Distribution" banner with the reference-number search (Figma 1114:192, Search 1272:5095). */
interface MobileQueueHeaderProps {
  /** Called on every keystroke in the reference-number search. */
  onSearch: (query: string) => void;
}

export function MobileQueueHeader({ onSearch }: MobileQueueHeaderProps) {
  return (
    <header className="flex h-mobile-queue-banner flex-col rounded-[19px] bg-navy px-6.25 pt-6 font-sans text-white">
      <div className="-mr-4 flex items-center gap-3.5 pl-0.25">
        <img src={boxIcon} alt="" className="size-11 shrink-0" />
        <div>
          <h1 className="text-mobile-queue-title leading-[normal] font-bold">Relief Goods Distribution</h1>
          <p className="text-mobile-small leading-[normal]">Prioritization and Scheduling</p>
        </div>
      </div>
      <label className="group mt-auto mb-6 flex h-10.25 cursor-text items-center gap-2.5 rounded-full bg-mobile-search px-5 shadow-raised">
        <img src={searchIcon} alt="" className="size-4.5 shrink-0 group-focus-within:hidden" />
        <input
          type="search"
          aria-label="Search for reference number"
          placeholder="Search for Reference No."
          onChange={(event) => onSearch(event.target.value)}
          className="min-w-0 flex-1 bg-transparent text-mobile-body text-ink outline-none placeholder:text-mobile-search-ink focus:placeholder:text-transparent"
        />
      </label>
    </header>
  );
}
