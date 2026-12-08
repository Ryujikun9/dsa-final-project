import { useState, type FormEvent } from 'react';
import searchIcon from '../../../assets/hotlines/search.png';
import boxIcon from '../../../assets/queue/relief-box.svg';
import { REFERENCE_EXAMPLE, isValidReference, normalizeReference } from '../../../services/reliefRequests';

interface QueueHeaderProps {
  /** Called with a reference number in the 01-00245-2025 format when the user presses Enter. */
  onSearch: (reference: string) => void;
}

/** Navy banner: "Relief Goods Distribution" with the reference-number search. */
export function QueueHeader({ onSearch }: QueueHeaderProps) {
  const [value, setValue] = useState('');
  const [formatError, setFormatError] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!value.trim()) return;
    if (!isValidReference(value)) {
      setFormatError(true);
      return;
    }
    setFormatError(false);
    onSearch(normalizeReference(value));
  };

  return (
    <header className="flex h-queue-header-h w-full items-center rounded-card bg-navy pr-18 pl-9 font-sans shadow-field">
      <img src={boxIcon} alt="" className="size-18.5 shrink-0" />
      <div className="ml-4.75 flex flex-1 flex-col text-white">
        <h1 className="text-display font-bold">Relief Goods Distribution</h1>
        <p className="text-xl">Prioritization and Scheduling</p>
      </div>
      <form role="search" onSubmit={handleSubmit} className="relative shrink-0">
        <label className="group flex h-12.5 w-queue-search cursor-text items-center gap-2.5 rounded-search bg-card px-6.25 shadow-raised">
          <img src={searchIcon} alt="" className="size-6 shrink-0 group-focus-within:hidden" />
          <input
            type="search"
            inputMode="numeric"
            aria-label="Search for reference number"
            aria-invalid={formatError}
            aria-describedby={formatError ? 'reference-format-hint' : undefined}
            placeholder="Search for Reference No."
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              if (formatError) setFormatError(false);
            }}
            className="min-w-0 flex-1 bg-transparent text-xl text-ink outline-none placeholder:text-search-placeholder focus:placeholder:text-transparent"
          />
        </label>
        {formatError && (
          <p id="reference-format-hint" role="alert" className="absolute top-full left-2 mt-1.5 text-sm text-white">
            Use the format {REFERENCE_EXAMPLE}
          </p>
        )}
      </form>
    </header>
  );
}
