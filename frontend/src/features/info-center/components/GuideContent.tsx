import type { GuidePhase, GuidePhaseContent } from '../../../types/infoCenter';
import { GuideSection } from './GuideSection';

interface GuideContentProps {
  phase: GuidePhase;
  content: GuidePhaseContent;
}

/** The text for one phase: an optional italic intro, then the sections. */
export function GuideContent({ phase, content }: GuideContentProps) {
  return (
    <div
      id="guide-panel"
      role="tabpanel"
      aria-labelledby={`guide-tab-${phase}`}
      className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-13 pl-12 font-display text-2xl leading-8 tracking-guide text-black"
    >
      {content.intro && <p className="font-bold italic">{content.intro}</p>}
      {content.sections.map((section) => (
        <GuideSection key={section.title} section={section} />
      ))}
    </div>
  );
}
