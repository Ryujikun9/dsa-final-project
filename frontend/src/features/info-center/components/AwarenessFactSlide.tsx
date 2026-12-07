import type { AwarenessFact } from '../../../types/infoCenter';

interface AwarenessFactSlideProps {
  fact: AwarenessFact;
}

/** Fact slide: light gradient panel with the fact, photo on the right third. */
export function AwarenessFactSlide({ fact }: AwarenessFactSlideProps) {
  return (
    <div className="flex h-full">
      <div className="relative z-1 flex basis-2/3 flex-col justify-center gap-2 bg-linear-to-b from-fact-from to-fact-to pr-6 pl-17.5 shadow-raised">
        <h3 className="leading-8.75 font-bold text-ink">{fact.title}</h3>
        <p className="text-fact text-ink">
          <span className="font-bold">Fact:</span> {fact.fact}
        </p>
      </div>
      {fact.image ? <img src={fact.image} alt="" className="min-w-0 flex-1 object-cover" /> : <div className="flex-1" />}
    </div>
  );
}
