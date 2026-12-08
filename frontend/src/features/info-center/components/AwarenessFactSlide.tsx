import { useClickWithoutDrag } from '../../../lib/useClickWithoutDrag';
import type { AwarenessFact } from '../../../types/infoCenter';

interface AwarenessFactSlideProps {
  fact: AwarenessFact;
  /** Opens the fact's Educational Facts panel. */
  onOpen: () => void;
}

/** Fact slide: light gradient panel with the fact, photo on the right third. The whole slide opens its panel. */
export function AwarenessFactSlide({ fact, onOpen }: AwarenessFactSlideProps) {
  const clickHandlers = useClickWithoutDrag(onOpen);

  return (
    <button
      type="button"
      {...clickHandlers}
      aria-haspopup="dialog"
      aria-label={`${fact.title}. Open educational facts`}
      className="group relative flex size-full cursor-pointer text-left"
    >
      <div className="relative z-1 flex h-full basis-2/3 flex-col justify-center gap-2 bg-linear-to-b from-fact-from to-fact-to pr-6 pl-17.5 shadow-raised">
        <h3 className="leading-8.75 font-bold text-ink">{fact.title}</h3>
        <p className="text-fact text-ink">
          <span className="font-bold">Fact:</span> {fact.fact}
        </p>
      </div>
      <img src={fact.image} alt="" className="h-full min-w-0 flex-1 object-cover" />
      {/* Dark blue hover / focus overlay showing the slide opens a panel. */}
      <span className="pointer-events-none absolute inset-0 z-2 bg-navy/35 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100" />
    </button>
  );
}
