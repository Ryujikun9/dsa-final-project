import { useEffect, useState } from 'react';
import { Button } from '../../../components/Button';
import { Modal } from '../../../components/Modal';
import { searchByName, type NameSearchResult } from '../../../services/reliefRequests';
import { priorityPillClass } from '../priorityStyle';

interface NameSearchModalProps {
  /** Name typed in the Queue search (at least 2 letters). */
  name: string;
  onClose: () => void;
}

type SearchState =
  | { kind: 'loading' }
  | { kind: 'done'; results: NameSearchResult[] }
  | { kind: 'error' };

const TITLE_ID = 'name-search-title';

const PRIORITY_LABEL: Record<string, string> = { HIGH: 'High', MEDIUM: 'Medium', LOW: 'Neutral' };

/** "2026-11-20" -> "November 20, 2026" */
const formatDate = (iso: string | null) => {
  if (!iso) return 'To be announced';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
};

/** "09:30:00" -> "9:30 AM" */
const formatTime = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

/** Results of the "Search for Name" box: each matching household's priority, place in line, schedule and site. */
export function NameSearchModal({ name, onClose }: NameSearchModalProps) {
  const [state, setState] = useState<SearchState>({ kind: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    setState({ kind: 'loading' });
    searchByName(name, controller.signal)
      .then((results) => setState({ kind: 'done', results }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ kind: 'error' });
      });
    return () => controller.abort();
  }, [name]);

  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} closeOnBackdrop>
      <div className="my-6 flex w-[720px] flex-col rounded-queue bg-white px-10 pt-9 pb-8 font-display shadow-modal">
        <p className="text-body text-popup-muted">Search results for</p>
        <h2 id={TITLE_ID} className="break-words text-black font-heading text-display">
          “{name}”
        </h2>

        <div className="mt-5 min-h-32">
          {state.kind === 'loading' && <p className="text-body text-popup-muted">Searching…</p>}
          {state.kind === 'error' && <p className="text-body text-black">Couldn't reach the server. Please try again in a moment.</p>}
          {state.kind === 'done' && state.results.length === 0 && (
            <p className="text-body text-black">
              No one named <b>{name}</b> is on the list. Check the spelling, or try just the first or last name.
            </p>
          )}
          {state.kind === 'done' && state.results.length > 0 && (
            <ul className="flex flex-col gap-4">
              {state.results.map((result, index) => (
                <ResultCard key={`${result.name}-${index}`} result={result} />
              ))}
            </ul>
          )}
        </div>

        <Button variant="darken" size="bare" onClick={onClose} className="mt-6 h-12.75 w-35.75 self-end rounded-aid text-card-title font-bold">
          Close
        </Button>
      </div>
    </Modal>
  );
}

function ResultCard({ result }: { result: NameSearchResult }) {
  const claimed = result.claimStatus?.toUpperCase() === 'CLAIMED';
  const priority = result.priorityLevel?.toUpperCase() ?? 'LOW';

  return (
    <li className="rounded-tile bg-status-dispatched/45 px-6 py-5 text-body text-black">
      <div className="flex flex-wrap items-center gap-3">
        <span className="mr-auto type-row-title font-bold">{result.name}</span>
        <span className={`flex h-9.5 items-center rounded-search px-4 text-body ${priorityPillClass(priority)}`}>
          {PRIORITY_LABEL[priority] ?? 'Neutral'}
        </span>
        <span
          className={`flex h-9.5 items-center rounded-search px-4 text-card-title font-bold ${
            claimed ? 'bg-success text-white' : 'border border-black bg-white text-black'
          }`}
        >
          {claimed ? 'Claimed' : 'Waiting'}
        </span>
      </div>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5">
        <dt className="font-bold">Queue No.</dt>
        <dd>{result.queueNumber ?? (claimed ? 'Already claimed' : '—')}</dd>
        <dt className="font-bold">Schedule</dt>
        <dd>
          {formatDate(result.distributionDate)}
          {result.distributionDate && result.scheduleTime ? `, ${formatTime(result.scheduleTime)}` : ''}
        </dd>
        <dt className="font-bold">Site</dt>
        <dd>{result.site?.trim() || 'To be announced'}</dd>
      </dl>
    </li>
  );
}
