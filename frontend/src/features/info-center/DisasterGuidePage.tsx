import { useState } from 'react';
import type { DisasterGuide, GuidePhase } from '../../types/infoCenter';
import { DownloadPdfButton } from './components/DownloadPdfButton';
import { GuideContent } from './components/GuideContent';
import { PhaseTabs } from './components/PhaseTabs';

interface DisasterGuidePageProps {
  guide: DisasterGuide;
}

/**
 * One page for all six disaster guides (flow screens 29-34).
 * A single phase state drives both the tabs and the content, so they always match.
 */
export function DisasterGuidePage({ guide }: DisasterGuidePageProps) {
  const [phase, setPhase] = useState<GuidePhase>('before');

  return (
    <div className="px-25.5 pt-15.75">
      <article className="flex h-guide-h flex-col rounded-sheet bg-white pb-3.5 shadow-raised">
        <header className="flex h-12.75 shrink-0 items-center border-b border-navy pl-12">
          <h2 className="font-display text-2xl leading-none font-extrabold tracking-heading text-navy uppercase">
            {guide.title}
          </h2>
        </header>
        <div className="mx-5.5 mt-4.75">
          <PhaseTabs active={phase} onChange={setPhase} />
        </div>
        <div className="mt-6 flex min-h-0 flex-1 flex-col">
          <GuideContent phase={phase} content={guide.phases[phase]} />
        </div>
        <div className="mt-3 flex shrink-0 justify-end pr-8">
          <DownloadPdfButton guideTitle={guide.title} />
        </div>
      </article>
    </div>
  );
}
