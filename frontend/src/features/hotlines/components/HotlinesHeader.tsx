import phoneIcon from '../../../assets/hotlines/phone-banner.svg';
import { SearchInput } from '../../../components/SearchInput';

interface HotlinesHeaderProps {
  /** Called on every keystroke in the hotline search. */
  onSearch: (query: string) => void;
}

/** Navy banner with the page title and hotline search (Figma 806:5044). */
export function HotlinesHeader({ onSearch }: HotlinesHeaderProps) {
  return (
    <header className="flex h-hotlines-header items-center rounded-card bg-navy pr-16.5 pl-16.5 shadow-inset">
      <span className="flex size-27.75 shrink-0 items-center justify-center rounded-full bg-white">
        <img src={phoneIcon} alt="" className="h-21.75 w-21.5" />
      </span>
      <div className="ml-6.5 flex flex-1 flex-col gap-1.5 text-white">
        <h1 className="text-4xl font-bold">Emergency Hotlines</h1>
        <p className="text-xl">Get help, stay informed, and reach the right agency.</p>
      </div>
      <SearchInput placeholder="Search for hotlines..." label="Search hotlines" onSearch={onSearch} />
    </header>
  );
}
