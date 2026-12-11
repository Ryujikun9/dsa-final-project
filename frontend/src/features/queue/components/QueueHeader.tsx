import { useState, type FormEvent } from 'react';
import searchIcon from '../../../assets/hotlines/search.png';
import boxIcon from '../../../assets/queue/relief-box.svg';
import { isSearchableName } from '../../../services/reliefRequests';

interface QueueHeaderProps {
  /** Called with the typed name when the user presses Enter. */
  onSearch: (name: string) => void;
}

/** Navy banner: "Relief Goods Distribution" with the name search. */
export function QueueHeader({ onSearch }: QueueHeaderProps) {
  const [value, setValue] = useState('');
  const [tooShort, setTooShort] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!value.trim()) return;
    if (!isSearchableName(value)) {
      setTooShort(true);
      return;
    }
    setTooShort(false);
    onSearch(value.trim().replace(/\s+/g, ' '));
  };

  return (
    <header className="flex h-queue-header-h w-full items-center rounded-card bg-navy px-section shadow-field">
      <img src={boxIcon} alt="" className="size-18.5 shrink-0" />
      <div className="ml-4.75 flex flex-1 flex-col text-white">
        <h1 className="font-heading text-page-title">Relief Goods Distribution</h1>
        <p className="text-subtitle">Prioritization and Scheduling</p>
      </div>
      <form role="search" onSubmit={handleSubmit} className="relative shrink-0">
        <label className="group flex h-control-compact w-queue-search cursor-text items-center gap-2.5 rounded-search bg-card px-compact-x shadow-raised">
          <img src={searchIcon} alt="" className="size-5 shrink-0 group-focus-within:hidden" />
          <input
            type="search"
            aria-label="Search for a name"
            aria-invalid={tooShort}
            aria-describedby={tooShort ? 'name-search-hint' : undefined}
            placeholder="Search for Name"
            maxLength={80}
            autoComplete="off"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              if (tooShort) setTooShort(false);
            }}
            className="min-w-0 flex-1 bg-transparent text-input text-ink outline-none placeholder:text-input-placeholder focus:placeholder:text-transparent"
          />
        </label>
        {tooShort && (
          <p id="name-search-hint" role="alert" className="absolute top-full left-2 mt-1.5 text-subtitle text-white">
            Type at least 2 letters of the name
          </p>
        )}
      </form>
    </header>
  );
}
