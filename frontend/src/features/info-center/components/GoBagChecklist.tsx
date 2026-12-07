import { useState } from 'react';
import schoolBagIcon from '../../../assets/info-center/school-bag.svg';
import { Checkbox } from '../../../components/Checkbox';
import { GO_BAG_COLUMN_COUNT } from '../../../data/informationCenter';
import { useApi } from '../../../lib/useApi';
import { INFO_CENTER_API } from '../../../services/infoCenterApi';
import type { GoBagItem } from '../../../types/infoCenter';
import { LoadStatus } from './LoadStatus';
import { ReadinessRing } from './ReadinessRing';

interface GoBagChecklistProps {
  className?: string;
}

const COLUMN_WIDTH = ['w-38.75', 'w-38.5', 'w-38.5'] as const;

/** Splits the items top-to-bottom into `count` columns, like the design (5 per column for 15 items). */
function toColumns(items: readonly GoBagItem[], count: number) {
  const perColumn = Math.ceil(items.length / count);
  return Array.from({ length: count }, (_, index) => items.slice(index * perColumn, (index + 1) * perColumn)).filter(
    (column) => column.length > 0,
  );
}

/** Emergency Go-Bag checklist. Items come from the backend; checkboxes are local state only. */
export function GoBagChecklist({ className = '' }: GoBagChecklistProps) {
  const { data: items, error } = useApi<GoBagItem[]>(INFO_CENTER_API.goBagItems);
  const [checked, setChecked] = useState<ReadonlySet<number>>(new Set());

  const toggle = (id: number, isChecked: boolean) =>
    setChecked((current) => {
      const nextChecked = new Set(current);
      if (isChecked) nextChecked.add(id);
      else nextChecked.delete(id);
      return nextChecked;
    });

  const checkedCount = items?.filter((item) => checked.has(item.id)).length ?? 0;
  const readiness = items?.length ? Math.round((checkedCount / items.length) * 100) : 0;

  return (
    <section aria-labelledby="go-bag-title" className={`relative flex flex-col ${className}`}>
      <div className="absolute inset-x-0 top-0 h-54.25 rounded-info bg-navy shadow-raised" />
      <header className="relative flex h-13 items-center gap-3.5 pl-3">
        <img src={schoolBagIcon} alt="" className="size-5.75" />
        <h2 id="go-bag-title" className="leading-4.5 font-semibold text-white">
          Emergency Go-Bag Checklist
        </h2>
      </header>
      <div className="relative flex h-47.5 items-center rounded-info bg-white pl-3.75 shadow-raised">
        {items ? (
          <div className="flex self-start pt-4.5">
            {toColumns(items, GO_BAG_COLUMN_COUNT).map((column, columnIndex) => (
              <ul key={column[0].id} className={`flex flex-col ${COLUMN_WIDTH[columnIndex]}`}>
                {column.map((item) => (
                  <li key={item.id} className="flex h-7.25 items-center">
                    <Checkbox
                      id={`go-bag-${item.id}`}
                      size="sm"
                      checked={checked.has(item.id)}
                      onChange={(isChecked) => toggle(item.id, isChecked)}
                    >
                      {item.name}
                    </Checkbox>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ) : (
          <LoadStatus what="the checklist" error={error} />
        )}
        <div className="ml-auto pr-12">
          <ReadinessRing value={`${readiness}%`} />
        </div>
      </div>
    </section>
  );
}
