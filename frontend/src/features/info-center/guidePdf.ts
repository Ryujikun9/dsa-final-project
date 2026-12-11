import { buildTextPdf, downloadBlob, type PdfBlock } from '../../lib/textPdf';
import type { DisasterGuide, GuidePhase } from '../../types/infoCenter';

const PHASE_TITLES: Record<GuidePhase, string> = { before: 'Before', during: 'During', after: 'After' };

/** The whole guide (all three phases) as PDF blocks. */
function guideBlocks(guide: DisasterGuide): PdfBlock[] {
  const blocks: PdfBlock[] = [
    { text: guide.title, size: 20, bold: true },
    { text: 'Barangay DRRM Information Center', size: 10, spaceBefore: 2 },
  ];
  for (const phase of ['before', 'during', 'after'] as const) {
    const content = guide.phases[phase];
    blocks.push({ text: `${PHASE_TITLES[phase]} the disaster`, size: 15, bold: true, spaceBefore: 16 });
    if (content.intro) blocks.push({ text: content.intro, bold: true, spaceBefore: 4 });
    for (const section of content.sections) {
      blocks.push({ text: section.title, size: 11.5, bold: true, spaceBefore: 8 });
      for (const item of section.items) blocks.push({ text: item, bullet: true, spaceBefore: 2 });
    }
  }
  return blocks;
}

/** Downloads e.g. "typhoon-guide.pdf" with every phase of the guide. */
export function downloadGuidePdf(guide: DisasterGuide) {
  downloadBlob(buildTextPdf(guideBlocks(guide)), `${guide.topic}-guide.pdf`);
}
