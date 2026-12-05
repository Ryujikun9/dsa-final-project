import { useState } from 'react';
import { QUEUE_STATUS } from '../../data/queue';
import { NowServingCard } from './components/NowServingCard';
import { QueueHeader } from './components/QueueHeader';
import { QueueList } from './components/QueueList';
import { RequestReliefButton } from './components/RequestReliefButton';
import { RequestReliefModal } from './components/RequestReliefModal';
import { RequestSubmittedModal } from './components/RequestSubmittedModal';
import { SponsorsCard } from './components/SponsorsCard';

type RequestPopup = 'request' | 'submitted' | null;

/** Queue (Figma 352:282), opened from the After Typhoon dashboard's queue banner arrow. */
export function QueuePage() {
  const [popup, setPopup] = useState<RequestPopup>(null);
  const closePopup = () => setPopup(null);

  return (
    <div className="flex min-h-full flex-col bg-white pt-10.75 pr-14.75 pl-14.75 font-display">
      <QueueHeader />
      <div className="mt-13 mr-4.25 ml-4.25 flex gap-9.5">
        <div className="flex min-w-0 grow basis-queue-list flex-col gap-12.25">
          <QueueList />
          <RequestReliefButton onClick={() => setPopup('request')} />
        </div>
        <div className="flex grow basis-queue-serving flex-col gap-10.25">
          <NowServingCard status={QUEUE_STATUS} />
          <SponsorsCard />
        </div>
      </div>
      {popup === 'request' && <RequestReliefModal onCancel={closePopup} onSubmit={() => setPopup('submitted')} />}
      {popup === 'submitted' && <RequestSubmittedModal onDone={closePopup} />}
    </div>
  );
}
