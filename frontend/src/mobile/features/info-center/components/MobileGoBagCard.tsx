import { useState } from 'react';
import schoolBagIcon from '../../../../assets/info-center/school-bag.svg';
import { Checkbox } from '../../../../components/Checkbox';
import { goBagReadiness } from '../../../../data/informationCenter';
import { MOBILE_GO_BAG_COLUMNS } from '../../../data/infoCenter';

const TOTAL_ITEMS = MOBILE_GO_BAG_COLUMNS.flat().length;

/** Emergency Go-Bag checklist (Figma gobag/mobile 1661:14683). Checkboxes are local state only, like desktop; the ring shows how many are ticked. */
export function MobileGoBagCard() {
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());

  const toggle = (id: string, isChecked: boolean) =>
    setChecked((current) => {
      const nextChecked = new Set(current);
      if (isChecked) nextChecked.add(id);
      else nextChecked.delete(id);
      return nextChecked;
    });

  return (
    <section aria-labelledby="mobile-go-bag-title" className="shrink-0 overflow-hidden rounded-info bg-white shadow-raised">
      <header className="flex h-10.25 items-center gap-2.5 bg-navy pl-3.25">
        <img src={schoolBagIcon} alt="" className="size-5.5" />
        <h2 id="mobile-go-bag-title" className="leading-4.5 font-semibold text-white">
          Emergency Go-Bag Checklist
        </h2>
      </header>
      <div className="mx-auto mt-2.75 flex size-mobile-gobag-ring items-center justify-center rounded-full bg-panel-grey shadow-inset">
        <div className="flex size-mobile-gobag-ring-inner flex-col items-center justify-center rounded-full bg-white font-display text-black">
          <span className="text-2xl leading-4.5 font-extrabold">{goBagReadiness(checked.size, TOTAL_ITEMS)}</span>
          <span className="mt-1.5 text-xs leading-4.5 font-medium">Ready</span>
        </div>
      </div>
      <div className="mt-1 grid grid-cols-2 pr-2 pb-2.5 pl-7.5">
        {MOBILE_GO_BAG_COLUMNS.map((column) => (
          <ul key={column[0].id} className="flex flex-col">
            {column.map((item) => (
              <li key={item.id} className="flex h-6.5 items-center">
                <Checkbox
                  id={`mobile-go-bag-${item.id}`}
                  size="sm"
                  checked={checked.has(item.id)}
                  onChange={(isChecked) => toggle(item.id, isChecked)}
                >
                  {item.label}
                </Checkbox>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
