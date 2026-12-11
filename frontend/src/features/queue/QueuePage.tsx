import { useState } from 'react';
import searchIcon from '../../assets/queue/public/search.svg';
import { PageHeader } from '../../components/PageHeader';
import type { SponsorId } from '../../data/queue';
import { refreshReliefStatus, useReliefStatus } from '../../lib/reliefBanner';
import { fetchRegistrationStatus, unavailableReason, type SubmitResult } from '../../services/reliefRequests';
import { BatchUnavailableModal } from './components/BatchUnavailableModal';
import { DonatedItemsModal } from './components/donations/DonatedItemsModal';
import { ViewAllGoodsModal } from './components/donations/ViewAllGoodsModal';
import { PublicNowServingCard } from './components/public/PublicNowServingCard';
import { PublicQueueList } from './components/public/PublicQueueList';
import { RequestReliefButton } from './components/RequestReliefButton';
import { RequestReliefModal } from './components/RequestReliefModal';
import { RequestSubmittedModal } from './components/RequestSubmittedModal';
import { SponsorsCard } from './components/SponsorsCard';
import { useQueue } from './useQueue';
import { useSponsors } from './useSponsors';

/** Which popup is open over the Queue. A sponsor's Donated Relief Items popup has its own state below. */
type QueuePopup = 'request' | 'submitted' | 'goods' | null;

/**
 * Public Relief Goods Distribution (/queue), Figma 2117:10924.
 * Left: households in line by reference number and priority; a row opens to show schedule, site and queue number.
 * Right: Now Serving / Up Next and the sponsors carousel. The header search filters the list by reference number.
 */
export function QueuePage() {
  const [popup, setPopup] = useState<QueuePopup>(null);
  const [submitted, setSubmitted] = useState<SubmitResult | null>(null);
  const [sponsorId, setSponsorId] = useState<SponsorId | null>(null);
  const [query, setQuery] = useState('');
  const sponsors = useSponsors();
  const queue = useQueue();
  const reliefStatus = useReliefStatus();
  /** Set when the form can't be used: registration closed or the batch is full. */
  const [unavailable, setUnavailable] = useState<'closed' | 'full' | null>(null);
  const [checking, setChecking] = useState(false);

  /** Request Relief Goods: check the latest batch status first, then open the form or the "please wait" popup. */
  const openRequestForm = async () => {
    if (checking) return;
    setChecking(true);
    try {
      const reason = unavailableReason(await fetchRegistrationStatus());
      if (reason) setUnavailable(reason);
      else setPopup('request');
    } catch {
      // Can't check right now: open the form anyway; the server checks again on submit.
      setPopup('request');
    } finally {
      setChecking(false);
      void refreshReliefStatus();
    }
  };
  const closePopup = () => {
    setPopup(null);
    setSponsorId(null);
  };
  /** Opening a sponsor closes View All Goods, as before. */
  const openSponsorPopup = (id: SponsorId) => {
    setPopup(null);
    setSponsorId(id);
  };
  const openSponsor = sponsors.find((sponsor) => sponsor.id === sponsorId);

  return (
    <div className="flex min-h-full flex-col bg-surface">
      <PageHeader
        title="RELIEF GOODS DISTRIBUTION"
        subtitle="Prioritization and Scheduling"
        aside={
          // Figma 1219:11078: the placeholder clears on focus, leaving only the caret (1219:11058).
          <label className="flex h-control w-queue-search max-w-full items-center gap-3 rounded-full border border-page-rule bg-pq-search px-5 focus-within:border-primary">
            <img src={searchIcon} alt="" width={18} height={18} />
            <span className="sr-only">Search for reference number</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search for Reference No."
              className="min-w-0 flex-1 bg-transparent text-input text-black outline-none placeholder:text-input-placeholder focus:placeholder:text-transparent"
            />
          </label>
        }
      />

      <div className="flex flex-1 gap-section page-canvas">
        <div className="flex min-w-0 flex-1 flex-col gap-card-gap">
          <PublicQueueList entries={queue.entries} state={queue.state} onRetry={queue.reload} query={query} />
          <div aria-busy={checking}>
            <RequestReliefButton onClick={() => void openRequestForm()} />
          </div>
        </div>
        <div className="flex w-queue-serving shrink-0 flex-col gap-card-gap">
          <PublicNowServingCard serving={queue.entries[0]} next={queue.entries[1]} loading={queue.state === 'loading'} />
          <SponsorsCard sponsors={sponsors} onViewAll={() => setPopup('goods')} onOpenSponsor={openSponsorPopup} />
        </div>
      </div>

      {popup === 'request' && (
        <RequestReliefModal
          onCancel={closePopup}
          onUnavailable={(reason) => {
            setPopup(null);
            setUnavailable(reason);
            void refreshReliefStatus();
          }}
          onSubmit={(result) => {
            setSubmitted(result);
            setPopup('submitted');
            queue.reload(); // show the new request in the list right away
          }}
        />
      )}
      {popup === 'submitted' && submitted && <RequestSubmittedModal result={submitted} onDone={closePopup} />}
      {popup === 'goods' && <ViewAllGoodsModal sponsors={sponsors} onClose={closePopup} onOpenSponsor={openSponsorPopup} />}
      {openSponsor && <DonatedItemsModal sponsor={openSponsor} onClose={closePopup} />}
      {unavailable && (
        <BatchUnavailableModal reason={unavailable} batchNumber={reliefStatus?.batchNumber} onClose={() => setUnavailable(null)} />
      )}
    </div>
  );
}
