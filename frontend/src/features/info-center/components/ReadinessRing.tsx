import ringInner from '../../../assets/info-center/go-bag-ring-inner.svg';
import ringOuter from '../../../assets/info-center/go-bag-ring.svg';

interface ReadinessRingProps {
  value: string;
}

/** Grey ring with the Go-Bag readiness in the middle (Figma 2338:5677-5680). */
export function ReadinessRing({ value }: ReadinessRingProps) {
  return (
    <div className="relative h-28.75 w-30 shrink-0">
      <img src={ringOuter} alt="" width={120} height={115} className="absolute top-0 left-0" />
      <img src={ringInner} alt="" width={82} height={80} className="absolute top-4.5 left-4.75" />
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-1.5 font-display text-black">
        <span className="font-heading text-page-title leading-4.5 tabular-nums">{value}</span>
        <span className="text-caption leading-4.5 font-medium">Ready</span>
      </div>
    </div>
  );
}
