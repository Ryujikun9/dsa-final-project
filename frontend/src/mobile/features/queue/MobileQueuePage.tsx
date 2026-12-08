import { useState } from 'react';
import plusIcon from '../../../assets/queue/plus.svg';
import { QUEUE_STATUS, type SponsorId } from '../../../data/queue';
import { MobileDonatedItemsPopup } from './components/MobileDonatedItemsPopup';
import { MobileNowServingCard } from './components/MobileNowServingCard';
import { MobileQueueHeader } from './components/MobileQueueHeader';
import { MobileQueueList } from './components/MobileQueueList';
import { MobileRequestSheet } from './components/MobileRequestSheet';
import { MobileSponsorsCard } from './components/MobileSponsorsCard';
import { MobileSubmittedPopup } from './components/MobileSubmittedPopup';
import { MobileViewAllGoodsSheet } from './components/MobileViewAllGoodsSheet';
import { useSponsors } from '../../../features/queue/useSponsors';

/** Which popup is open. A sponsor's Donated Relief Items popup has its own state below. */
type QueuePopup = 'request' | 'submitted' | 'goods' | null;

/** Relief Goods Distribution on mobile (Figma Android - Relief Goods Distribution 1114:182). Same flow as desktop. */
export function MobileQueuePage() {
  const [popup, setPopup] = useState<QueuePopup>(null);
  const [highPriority, setHighPriority] = useState(false);
  const [sponsorId, setSponsorId] = useState<SponsorId | null>(null);
  const sponsors = useSponsors();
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
    <div className="flex flex-1 flex-col bg-white px-3.5 pt-2.5 pb-4">
      <MobileQueueHeader />
      <div className="mt-2.5">
        <MobileNowServingCard status={QUEUE_STATUS} />
      </div>
      <div className="mt-4.75 -mx-1">
        <MobileQueueList />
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
        <MobileSponsorsCard sponsors={sponsors} onViewAll={() => setPopup('goods')} onOpenSponsor={openSponsorPopup} />
      </div>

      {popup === 'request' && (
        <MobileRequestSheet
          onCancel={closePopup}
          onSubmit={(high) => {
            setHighPriority(high);
            setPopup('submitted');
          }}
        />
      )}
      {popup === 'submitted' && <MobileSubmittedPopup highPriority={highPriority} onDone={closePopup} />}
      {popup === 'goods' && <MobileViewAllGoodsSheet sponsors={sponsors} onClose={closePopup} onOpenSponsor={openSponsorPopup} />}
      {openSponsor && <MobileDonatedItemsPopup sponsor={openSponsor} onClose={closePopup} />}
    </div>
  );
}
