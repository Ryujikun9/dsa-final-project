import { useState } from 'react';
import type { SponsorId } from '../../data/queue';
import { NowServingCard } from './components/NowServingCard';
import { QueueHeader } from './components/QueueHeader';
import { QueueList } from './components/QueueList';
import { RequestReliefButton } from './components/RequestReliefButton';
import { RequestReliefModal } from './components/RequestReliefModal';
import { RequestSubmittedModal } from './components/RequestSubmittedModal';
import { SponsorsCard } from './components/SponsorsCard';
import { DonatedItemsModal } from './components/donations/DonatedItemsModal';
import { ViewAllGoodsModal } from './components/donations/ViewAllGoodsModal';
import { ReferenceSearchModal } from './components/ReferenceSearchModal';
import { BatchUnavailableModal } from './components/BatchUnavailableModal';
import { refreshReliefStatus, useReliefStatus } from '../../lib/reliefBanner';
import { fetchRegistrationStatus, unavailableReason } from '../../services/reliefRequests';
import { useSponsors } from './useSponsors';
import { toQueueStatus, useQueue } from './useQueue';
import type { SubmitResult } from '../../services/reliefRequests';

/** Which popup is open over the Queue. A sponsor's Donated Relief Items popup has its own state below. */
type QueuePopup = 'request' | 'submitted' | 'goods' | null;

/** Queue (Figma 352:282), opened from the After Typhoon dashboard's queue banner arrow. */
export function QueuePage() {
  const [popup, setPopup] = useState<QueuePopup>(null);
  const [submitted, setSubmitted] = useState<SubmitResult | null>(null);
  const [sponsorId, setSponsorId] = useState<SponsorId | null>(null);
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
  /** Reference number being looked up from the header search. */
  const [searchedReference, setSearchedReference] = useState<string | null>(null);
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
    <div className="flex min-h-full flex-col bg-white pt-10.75 pr-14.75 pl-14.75 font-display">
      <QueueHeader onSearch={setSearchedReference} />
      <div className="mt-13 mr-4.25 ml-4.25 flex gap-9.5">
        <div className="flex min-w-0 grow basis-queue-list flex-col gap-7.75">
          <QueueList entries={queue.entries} state={queue.state} onRetry={queue.reload} />
          <RequestReliefButton onClick={() => void openRequestForm()} />
        </div>
        <div className="flex grow basis-queue-serving flex-col gap-15.25">
          <NowServingCard status={toQueueStatus(queue.entries)} loading={queue.state === 'loading'} />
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
      {searchedReference && (
        <ReferenceSearchModal reference={searchedReference} onClose={() => setSearchedReference(null)} />
      )}
    </div>
  );
}
