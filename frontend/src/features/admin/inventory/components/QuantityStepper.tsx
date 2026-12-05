interface QuantityStepperProps {
  value: number;
  /** Small unit after the number, e.g. "cans" (catalog stepper). */
  unit?: string;
  /** field: Bundle quantity box. compact: catalog "Qty per bundle". */
  size?: 'field' | 'compact';
}

const LOOK = {
  field: {
    box: 'h-13 rounded-field border-[0.5px] border-black/17 bg-field-fill px-1.5 shadow-raised',
    button: 'h-10 w-10.5 rounded-nav border border-stepper-border bg-field-fill text-2xl',
    value: 'text-base',
  },
  compact: {
    box: 'h-8 w-40.5 rounded-tile border border-catalog-border bg-white',
    button: 'h-full w-9 text-2xl',
    value: 'text-label',
  },
} as const;

/** "− n +" control. Static: the buttons do not change the number yet. */
export function QuantityStepper({ value, unit, size = 'field' }: QuantityStepperProps) {
  const look = LOOK[size];
  const handleStep = () => {
    // TODO(unconnected): quantities are static until form logic exists.
  };
  return (
    <div className={`flex items-center justify-between ${look.box}`}>
      <button type="button" aria-label="Decrease" onClick={handleStep} className={`cursor-pointer leading-none font-bold text-navy ${look.button}`}>
        −
      </button>
      <span className="flex flex-1 items-baseline justify-center gap-3">
        <span className={`font-bold text-legend-ink ${look.value} ${unit ? 'text-navy' : ''}`}>{value}</span>
        {unit && <span className="w-9.5 text-layer text-catalog-ink">{unit}</span>}
      </span>
      <button type="button" aria-label="Increase" onClick={handleStep} className={`cursor-pointer leading-none font-bold text-navy ${look.button}`}>
        +
      </button>
    </div>
  );
}
