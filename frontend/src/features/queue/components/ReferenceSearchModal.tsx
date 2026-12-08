import { useEffect, useState } from 'react';
import { Button } from '../../../components/Button';
import { Modal } from '../../../components/Modal';
import { searchByReference, type ReferenceSearchResult } from '../../../services/reliefRequests';
import { priorityPillClass } from '../priorityStyle';

interface ReferenceSearchModalProps {
  /** Reference number typed in the Queue search, already checked against the 01-00245-2025 format. */
  reference: string;
  onClose: () => void;
}

type SearchState =
  | { kind: 'loading' }
  | { kind: 'found'; result: ReferenceSearchResult }
  | { kind: 'not-found' }
  | { kind: 'error' };

const TITLE_ID = 'reference-search-title';

/** HIGH -> "High". */
const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();

const formatDate = (iso: string | null) =>
  iso ? new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString('en-US', { dateStyle: 'long' }) : '—';

/** "09:30:00" -> "9:30 AM" */
const formatTime = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

const formatDateTime = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short' }) : '—';

/** Result of the "Search for Reference No." box: the request's priority, queue number and status. */
export function ReferenceSearchModal({ reference, onClose }: ReferenceSearchModalProps) {
  const [state, setState] = useState<SearchState>({ kind: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    setState({ kind: 'loading' });
    searchByReference(reference, controller.signal)
      .then((result) => setState(result ? { kind: 'found', result } : { kind: 'not-found' }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ kind: 'error' });
      });
    return () => controller.abort();
  }, [reference]);

  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} closeOnBackdrop>
      <div className="flex w-[640px] flex-col rounded-queue bg-white px-10 pt-9 pb-8 font-display shadow-modal">
        <p className="text-lg text-popup-muted">Reference No.</p>
        <h2 id={TITLE_ID} className="text-display leading-tight font-bold text-black">
          {reference}
        </h2>

        <div className="mt-6 min-h-40">
          {state.kind === 'loading' && <p className="text-xl text-popup-muted">Searching…</p>}

          {state.kind === 'not-found' && (
            <p className="text-xl text-black">
              No relief request found for <b>{reference}</b>. Check the number on your request slip and try again.
            </p>
          )}

          {state.kind === 'error' && (
            <p className="text-xl text-black">Couldn't reach the server. Please try again in a moment.</p>
          )}

          {state.kind === 'found' && <ResultDetails result={state.result} />}
        </div>

        <Button variant="darken" size="bare" onClick={onClose} className="mt-6 h-12.75 w-35.75 self-end rounded-aid text-xl font-bold">
          Close
        </Button>
      </div>
    </Modal>
  );
}

function ResultDetails({ result }: { result: ReferenceSearchResult }) {
  const claimed = result.claimStatus?.toUpperCase() === 'CLAIMED';

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <span
          className={`flex h-10.75 min-w-39.25 items-center justify-center rounded-search px-5 text-2xl ${priorityPillClass(result.priorityLevel)}`}
        >
          {titleCase(result.priorityLevel ?? '')} Priority
        </span>
        <span
          className={`flex h-10.75 items-center rounded-search px-5 text-xl font-bold ${
            claimed ? 'bg-success text-white' : 'border border-black bg-white text-black'
          }`}
        >
          {claimed ? 'Claimed' : 'Unclaimed'}
        </span>
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 rounded-tile bg-status-dispatched/45 px-6 py-5 text-xl text-black">
        <dt className="font-bold">Current queue no.</dt>
        <dd>{result.queueNumber ?? (claimed ? 'Already claimed' : '—')}</dd>
        <dt className="font-bold">Schedule</dt>
        <dd>
          {result.distributionDate ? formatDate(result.distributionDate) : 'To be announced'}
          {result.distributionDate && result.scheduleTime ? `, ${formatTime(result.scheduleTime)}` : ''}
        </dd>
        <dt className="font-bold">Site</dt>
        <dd>{result.site?.trim() || 'To be announced'}</dd>
        <dt className="font-bold">Submitted</dt>
        <dd>{formatDateTime(result.submittedAt)}</dd>
      </dl>
    </div>
  );
}
