interface ReadinessRingProps {
  value: string;
}

/** Grey ring with the Go-Bag readiness in the middle. */
export function ReadinessRing({ value }: ReadinessRingProps) {
  return (
    <div className="flex h-31 w-27.75 shrink-0 items-center justify-center rounded-full bg-panel-grey shadow-inset">
      <div className="flex h-21.5 w-19.25 flex-col items-center justify-center rounded-full bg-white font-display text-black">
        <span className="text-2xl leading-6 font-extrabold">{value}</span>
        <span className="text-xs leading-4.5 font-medium">Ready</span>
      </div>
    </div>
  );
}
