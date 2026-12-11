import type { ReportActivity } from '../../../../data/admin/incidentReports';

/** Dispatch & review history: blue dots joined by a cyan line, time over each entry (Figma 1532:11975). */
export function ActivityTimeline({ items }: { items: readonly ReportActivity[] }) {
  return (
    <ol className="flex flex-col">
      {items.map((item, index) => {
        const last = index === items.length - 1;
        return (
          <li key={item.time + item.text} className={`flex gap-3 ${last ? '' : 'min-h-22.25'}`}>
            <span className="flex w-4.75 shrink-0 flex-col items-center pt-1.5">
              <span className="size-4.75 rounded-full bg-timeline-dot" />
              {!last && <span className="mt-1 h-15 w-0.5 bg-timeline-line" />}
            </span>
            <div className="flex flex-col text-body leading-normal">
              <span className="font-bold text-review-caption">{item.time}</span>
              <span className="font-medium text-black">{item.text}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
