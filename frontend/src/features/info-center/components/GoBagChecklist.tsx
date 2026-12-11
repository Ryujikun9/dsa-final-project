import { useState } from 'react';
import schoolBagIcon from '../../../assets/info-center/school-bag.svg';
import { Checkbox } from '../../../components/Checkbox';
import { GO_BAG_COLUMNS, goBagReadiness } from '../../../data/informationCenter';
import { ReadinessRing } from './ReadinessRing';

interface GoBagChecklistProps {
  className?: string;
}

const COLUMN_WIDTH = ['w-38.75', 'w-38.5', 'w-38.5'] as const;
const TOTAL_ITEMS = GO_BAG_COLUMNS.flat().length;

/** Emergency Go-Bag checklist. Checkboxes are local state only; the ring shows how many are ticked. */
export function GoBagChecklist({ className = '' }: GoBagChecklistProps) {
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());

  const toggle = (id: string, isChecked: boolean) =>
    setChecked((current) => {
      const nextChecked = new Set(current);
      if (isChecked) nextChecked.add(id);
      else nextChecked.delete(id);
      return nextChecked;
    });

  return (
    <section aria-labelledby="go-bag-title" className={`relative flex flex-col ${className}`}>
      <div className="absolute inset-x-0 top-0 h-54.25 rounded-info bg-navy shadow-raised" />
      <header className="relative flex h-13 items-center gap-3.5 pl-3">
        <img src={schoolBagIcon} alt="" className="size-5.75" />
        <h2 id="go-bag-title" className="font-display leading-4.5 font-extrabold text-white uppercase">
          Emergency Go-Bag Checklist
        </h2>
      </header>
      <div className="relative flex h-47.5 items-center rounded-info bg-white pl-3.75 shadow-raised">
        <div className="flex self-start pt-4.5">
          {GO_BAG_COLUMNS.map((column, columnIndex) => (
            <ul key={column[0].id} className={`flex flex-col ${COLUMN_WIDTH[columnIndex]}`}>
              {column.map((item) => (
                <li key={item.id} className="flex h-7.25 items-center">
                  <Checkbox
                    id={`go-bag-${item.id}`}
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
        <div className="ml-auto pr-12">
          <ReadinessRing value={goBagReadiness(checked.size, TOTAL_ITEMS)} />
        </div>
      </div>
    </section>
  );
}
