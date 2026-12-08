import { useState } from 'react';
import plusIcon from '../../../assets/queue/plus.svg';
import { QUEUE_STATUS, SPONSORS, type SponsorId } from '../../../data/queue';
import { MobileDonatedItemsPopup } from './components/MobileDonatedItemsPopup';
import { MobileNowServingCard } from './components/MobileNowServingCard';
import { MobileQueueHeader } from './components/MobileQueueHeader';
import { MobileQueueList } from './components/MobileQueueList';
import { MobileRequestSheet } from './components/MobileRequestSheet';
import { MobileSponsorsCard } from './components/MobileSponsorsCard';
import { MobileSubmittedPopup } from './components/MobileSubmittedPopup';
import { MobileViewAllGoodsSheet } from './components/MobileViewAllGoodsSheet';
import { markReliefRequested } from '../../../lib/reliefBanner';

/** Which popup is open. A sponsor id opens that sponsor's Donated Relief Items popup. */
type QueuePopup = 'request' | 'submitted' | 'goods' | SponsorId | null;

/** Relief Goods Distribution on mobile (Figma Android - Relief Goods Distribution 1114:182). Same flow as desktop. */
export function MobileQueuePage() {
  const [popup, setPopup] = useState<QueuePopup>(null);
  const [highPriority, setHighPriority] = useState(false);
  const [query, setQuery] = useState('');
  const closePopup = () => setPopup(null);
  const openSponsor = SPONSORS.find((sponsor) => sponsor.id === popup);

  return (
    <div className="flex flex-1 flex-col bg-white px-3.5 pt-2.5 pb-4">
      <MobileQueueHeader onSearch={setQuery} />
      <div className="mt-2.5">
        <MobileNowServingCard status={QUEUE_STATUS} />
      </div>
      <div className="mt-4.75 -mx-1">
        <MobileQueueList query={query} />
      </div>
      <button
        type="button"
        onClick={() => setPopup('request')}
        className="mt-6.5 mr-0.5 ml-2.5 flex h-15.25 cursor-pointer items-center justify-center gap-1.5 rounded-[13px] bg-success font-display text-xl text-white transition hover:bg-success-deep"
      >
        <img src={plusIcon} alt="" className="size-6.75" />
        Request Relief Goods
      </button>
      <div className="mt-6.5 -mx-0.75">
        <MobileSponsorsCard onViewAll={() => setPopup('goods')} onOpenSponsor={setPopup} />
      </div>

      {popup === 'request' && (
        <MobileRequestSheet
          onCancel={closePopup}
          onSubmit={(high) => {
            markReliefRequested();
            setHighPriority(high);
            setPopup('submitted');
          }}
        />
      )}
      {popup === 'submitted' && <MobileSubmittedPopup highPriority={highPriority} onDone={closePopup} />}
      {popup === 'goods' && <MobileViewAllGoodsSheet onClose={closePopup} onOpenSponsor={setPopup} />}
      {openSponsor && <MobileDonatedItemsPopup sponsor={openSponsor} onClose={closePopup} />}
    </div>
  );
}
