import { useState } from 'react';
import type { DisasterGuide, GuidePhase } from '../../types/infoCenter';
import { DownloadPdfButton } from './components/DownloadPdfButton';
import { GuideContent } from './components/GuideContent';
import { PhaseTabs } from './components/PhaseTabs';

interface DisasterGuidePageProps {
  guide: DisasterGuide;
}

/**
 * One page for all six disaster guides (Figma Typhoon, Volcanic, ... guide components).
 * The text sits in an inset box on the left; the phase's two photos and Download PDF on the right.
 * A single phase state drives the tabs, the text and the photos, so they always match.
 */
export function DisasterGuidePage({ guide }: DisasterGuidePageProps) {
  const [phase, setPhase] = useState<GuidePhase>('before');
  const [topImage, bottomImage] = guide.images[phase];

  return (
    <div className="px-8 pt-6 pb-6">
      <article className="flex h-guide-h flex-col rounded-sheet bg-white pb-4 shadow-raised">
        <header className="flex h-14.25 shrink-0 items-center border-b border-navy pl-14.5">
          <h2 className="font-display text-2xl leading-none font-extrabold tracking-heading text-navy uppercase">
            {guide.title}
          </h2>
        </header>
        <div className="mx-6.75 mt-5">
          <PhaseTabs active={phase} onChange={setPhase} />
        </div>
        <div className="mt-3.75 flex min-h-0 flex-1 gap-3.25 pr-6.75 pl-5.5">
          <div className="relative flex min-w-0 flex-1 flex-col rounded-sheet bg-panel-grey/25 py-3.25 shadow-field">
            <GuideContent phase={phase} content={guide.phases[phase]} />
          </div>
          <div className="flex w-guide-side shrink-0 flex-col gap-3">
            <img src={topImage} alt="" className="block h-auto w-full shrink-0" />
            <div className="relative min-h-0 flex-1 overflow-hidden rounded-sheet">
              <img src={bottomImage} alt="" className="size-full object-cover" />
              <div className="absolute inset-0 rounded-sheet shadow-field" />
            </div>
            <DownloadPdfButton guide={guide} />
          </div>
        </div>
      </article>
    </div>
  );
}
