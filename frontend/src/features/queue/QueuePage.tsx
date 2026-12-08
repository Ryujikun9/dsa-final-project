import { useState } from 'react';
import { QUEUE_STATUS, SPONSORS, type SponsorId } from '../../data/queue';
import { NowServingCard } from './components/NowServingCard';
import { QueueHeader } from './components/QueueHeader';
import { QueueList } from './components/QueueList';
import { RequestReliefButton } from './components/RequestReliefButton';
import { RequestReliefModal } from './components/RequestReliefModal';
import { RequestSubmittedModal } from './components/RequestSubmittedModal';
import { SponsorsCard } from './components/SponsorsCard';
import { DonatedItemsModal } from './components/donations/DonatedItemsModal';
import { ViewAllGoodsModal } from './components/donations/ViewAllGoodsModal';
import { markReliefRequested } from '../../lib/reliefBanner';

/** Which popup is open over the Queue. A sponsor id opens that sponsor's Donated Relief Items popup. */
type QueuePopup = 'request' | 'submitted' | 'goods' | SponsorId | null;

/** Queue (Figma 352:282), opened from the After Typhoon dashboard's queue banner arrow. */
export function QueuePage() {
  const [popup, setPopup] = useState<QueuePopup>(null);
  const [highPriority, setHighPriority] = useState(false);
  const [query, setQuery] = useState('');
  const closePopup = () => setPopup(null);
  const openSponsor = SPONSORS.find((sponsor) => sponsor.id === popup);

  return (
    <div className="flex min-h-full flex-col bg-white pt-10.75 pr-14.75 pl-14.75 font-display">
      <QueueHeader onSearch={setQuery} />
      <div className="mt-13 mr-4.25 ml-4.25 flex gap-9.5">
        <div className="flex min-w-0 grow basis-queue-list flex-col gap-7.75">
          <QueueList query={query} />
          <RequestReliefButton onClick={() => setPopup('request')} />
        </div>
        <div className="flex grow basis-queue-serving flex-col gap-15.25">
          <NowServingCard status={QUEUE_STATUS} />
          <SponsorsCard onViewAll={() => setPopup('goods')} onOpenSponsor={setPopup} />
        </div>
      </div>
      {popup === 'request' && (
        <RequestReliefModal
          onCancel={closePopup}
          onSubmit={(high) => {
            markReliefRequested();
            setHighPriority(high);
            setPopup('submitted');
          }}
        />
      )}
      {popup === 'submitted' && <RequestSubmittedModal highPriority={highPriority} onDone={closePopup} />}
      {popup === 'goods' && <ViewAllGoodsModal onClose={closePopup} onOpenSponsor={setPopup} />}
      {openSponsor && <DonatedItemsModal sponsor={openSponsor} onClose={closePopup} />}
    </div>
  );
}
