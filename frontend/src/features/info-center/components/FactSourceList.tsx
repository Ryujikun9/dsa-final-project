import { Fragment } from 'react';
import type { FactSource } from '../../../types/infoCenter';

interface FactSourceListProps {
  sources: readonly FactSource[];
}

/** Lets a long link wrap after each "/" or "-" instead of mid-word. */
function BreakableUrl({ url }: { url: string }) {
  return url.split(/(?<=[/-])/).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <wbr />}
      {part}
    </Fragment>
  ));
}

/** Linked sources of an Educational Facts panel. Each title opens its article in a new tab, with the full link under it. */
export function FactSourceList({ sources }: FactSourceListProps) {
  return (
    <ul className="list-disc pl-6 text-advice font-medium text-ink">
      {sources.map((source) => (
        <li key={source.url}>
          <a
            href={source.url}
            target="_blank"
            rel="noreferrer"
            className="font-bold text-primary underline hover:text-navy"
          >
            {source.title}
          </a>
          <span className="block text-muted">
            <BreakableUrl url={source.url} />
          </span>
        </li>
      ))}
    </ul>
  );
}
