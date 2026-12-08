import boxIcon from '../../../assets/queue/relief-box.svg';
import { SearchInput } from '../../../components/SearchInput';

interface QueueHeaderProps {
  /** Called on every keystroke in the reference-number search. */
  onSearch: (query: string) => void;
}

/** Navy banner: "Relief Goods Distribution" with the reference-number search. */
export function QueueHeader({ onSearch }: QueueHeaderProps) {
  return (
    <header className="flex h-queue-header-h w-full items-center rounded-card bg-navy pr-18 pl-9 font-sans shadow-field">
      <img src={boxIcon} alt="" className="size-18.5 shrink-0" />
      <div className="ml-4.75 flex flex-1 flex-col text-white">
        <h1 className="text-display font-bold">Relief Goods Distribution</h1>
        <p className="text-xl">Prioritization and Scheduling</p>
      </div>
      <SearchInput variant="wide" placeholder="Search for Reference No." label="Search for reference number" onSearch={onSearch} />
    </header>
  );
}
