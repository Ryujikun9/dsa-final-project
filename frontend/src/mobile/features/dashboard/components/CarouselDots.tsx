interface CarouselDotsProps {
  count: number;
  active: number;
  onSelect: (index: number) => void;
  label: string;
}

/** Slide dots under the weather card (Figma Ellipse 1 / 2): blue for the current slide, white for the rest. */
export function CarouselDots({ count, active, onSelect, label }: CarouselDotsProps) {
  return (
    <div role="group" aria-label={label} className="flex gap-6.25">
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          onClick={() => onSelect(index)}
          aria-label={`Slide ${index + 1}`}
          aria-current={index === active ? 'true' : undefined}
          className={`size-3.25 cursor-pointer rounded-full ${index === active ? 'bg-primary' : 'bg-white'}`}
        />
      ))}
    </div>
  );
}
