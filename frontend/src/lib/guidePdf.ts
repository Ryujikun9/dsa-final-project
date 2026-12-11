import type { DisasterGuide, GuidePhase } from '../types/infoCenter';

/*
 * Builds a plain-text PDF of a disaster guide (Before, During and After) without a PDF library.
 * It uses the standard Helvetica fonts every PDF viewer has built in, so nothing is embedded;
 * text is encoded as WinAnsi, and lines are wrapped with Helvetica's character widths.
 */

const PAGE_WIDTH = 595.28; // A4, in points
const PAGE_HEIGHT = 841.89;
const MARGIN = 56;
const TEXT_WIDTH = PAGE_WIDTH - 2 * MARGIN;
const BULLET_INDENT = 16;

type Font = 'regular' | 'bold' | 'boldItalic';

const FONT_RESOURCE: Record<Font, string> = { regular: 'F1', bold: 'F2', boldItalic: 'F3' };
const FONT_NAME: Record<Font, string> = {
  regular: 'Helvetica',
  bold: 'Helvetica-Bold',
  boldItalic: 'Helvetica-BoldOblique',
};

const PHASES: readonly { key: GuidePhase; label: string }[] = [
  { key: 'before', label: 'Before' },
  { key: 'during', label: 'During' },
  { key: 'after', label: 'After' },
];

/** Helvetica advance widths (1/1000 em) for ASCII 32-126. */
const HELVETICA_WIDTHS = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556,
  556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667,
  556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556,
  556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722,
  500, 500, 500, 334, 260, 334, 584,
];

/** Characters outside ASCII that WinAnsi can show: code and width. */
const WIN_ANSI: Record<string, { code: number; width: number }> = {
  '‘': { code: 0x91, width: 222 },
  '’': { code: 0x92, width: 222 },
  '“': { code: 0x93, width: 333 },
  '”': { code: 0x94, width: 333 },
  '•': { code: 0x95, width: 350 },
  '–': { code: 0x96, width: 556 },
  '—': { code: 0x97, width: 1000 },
  '…': { code: 0x85, width: 1000 },
  '°': { code: 0xb0, width: 400 },
  '×': { code: 0xd7, width: 584 },
};

function charWidth(char: string): number {
  const code = char.charCodeAt(0);
  if (code >= 32 && code <= 126) return HELVETICA_WIDTHS[code - 32];
  return WIN_ANSI[char]?.width ?? 556;
}

/** Bold faces are a little wider than regular Helvetica; this keeps wrapped bold lines inside the margin. */
function textWidth(text: string, font: Font, size: number): number {
  let units = 0;
  for (const char of text) units += charWidth(char);
  return (units * size * (font === 'regular' ? 1 : 1.08)) / 1000;
}

/** A PDF string literal, with non-ASCII characters written as WinAnsi octal escapes. */
function pdfString(text: string): string {
  let out = '(';
  for (const char of text) {
    const code = char.charCodeAt(0);
    if (char === '(' || char === ')' || char === '\\') out += `\\${char}`;
    else if (code >= 32 && code <= 126) out += char;
    else if (code >= 0xa0 && code <= 0xff) out += `\\${code.toString(8)}`;
    else if (WIN_ANSI[char]) out += `\\${WIN_ANSI[char].code.toString(8)}`;
    else out += '?';
  }
  return `${out})`;
}

function wrap(text: string, font: Font, size: number, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && textWidth(candidate, font, size) > width) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Lays text out top to bottom, starting a new page whenever the next line would not fit. */
class PageWriter {
  readonly pages: string[][] = [[]];
  private y = PAGE_HEIGHT - MARGIN;

  private get ops(): string[] {
    return this.pages[this.pages.length - 1];
  }

  private ensureRoom(height: number) {
    if (this.y - height < MARGIN) {
      this.pages.push([]);
      this.y = PAGE_HEIGHT - MARGIN;
    }
  }

  space(points: number) {
    this.y -= points;
  }

  /** Wrapped paragraph; `bullet` draws a bullet and indents the text. */
  paragraph(text: string, font: Font, size: number, options: { bullet?: boolean; keepWithNext?: number } = {}) {
    const leading = size * 1.4;
    const indent = options.bullet ? BULLET_INDENT : 0;
    const lines = wrap(text, font, size, TEXT_WIDTH - indent);
    lines.forEach((line, index) => {
      // Keep a heading on the same page as the first lines that follow it.
      this.ensureRoom(leading + (index === 0 ? (options.keepWithNext ?? 0) : 0));
      this.y -= leading;
      const baseline = (this.y + size * 0.3).toFixed(2);
      if (options.bullet && index === 0) this.text('•', 'regular', size, MARGIN + 4, baseline);
      this.text(line, font, size, MARGIN + indent, baseline);
    });
  }

  rule() {
    this.ensureRoom(10);
    this.y -= 6;
    this.ops.push(`0.6 w ${MARGIN} ${this.y.toFixed(2)} m ${PAGE_WIDTH - MARGIN} ${this.y.toFixed(2)} l S`);
    this.y -= 4;
  }

  private text(text: string, font: Font, size: number, x: number, y: string) {
    this.ops.push(`BT /${FONT_RESOURCE[font]} ${size} Tf ${x.toFixed(2)} ${y} Td ${pdfString(text)} Tj ET`);
  }
}

/** Assembles the objects into a PDF file with a cross-reference table. */
function assemble(pages: string[][]): string {
  const fonts: Font[] = ['regular', 'bold', 'boldItalic'];
  const fontIds = fonts.map((_, index) => 3 + index);
  const firstPageId = 3 + fonts.length;
  const pageIds = pages.map((_, index) => firstPageId + index * 2);

  const objects: string[] = [];
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`;
  fonts.forEach((font, index) => {
    objects[fontIds[index]] =
      `<< /Type /Font /Subtype /Type1 /BaseFont /${FONT_NAME[font]} /Encoding /WinAnsiEncoding >>`;
  });
  const fontDict = fonts.map((font, index) => `/${FONT_RESOURCE[font]} ${fontIds[index]} 0 R`).join(' ');

  pages.forEach((ops, index) => {
    const pageId = pageIds[index];
    const footer = `BT /F1 9 Tf ${MARGIN} 30 Td ${pdfString(`Page ${index + 1} of ${pages.length}`)} Tj ET`;
    const stream = [...ops, footer].join('\n');
    objects[pageId] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] ` +
      `/Resources << /Font << ${fontDict} >> >> /Contents ${pageId + 1} 0 R >>`;
    objects[pageId + 1] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
  });

  // Everything above is ASCII, so string lengths equal byte offsets.
  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (let id = 1; id < objects.length; id++) {
    offsets[id] = pdf.length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id++) pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return pdf;
}

/** The guide's Before, During and After content as a PDF file. */
export function buildGuidePdf(guide: DisasterGuide): Blob {
  const writer = new PageWriter();
  writer.paragraph(guide.title, 'bold', 20);
  writer.paragraph('Disaster preparedness guide', 'regular', 11);
  writer.rule();

  for (const { key, label } of PHASES) {
    const content = guide.phases[key];
    writer.space(12);
    writer.paragraph(label.toUpperCase(), 'bold', 15, { keepWithNext: 60 });
    if (content.intro) {
      writer.space(2);
      writer.paragraph(content.intro, 'boldItalic', 11);
    }
    for (const section of content.sections) {
      writer.space(8);
      writer.paragraph(`${section.title}:`, 'bold', 12, { keepWithNext: 30 });
      for (const item of section.items) writer.paragraph(item, 'regular', 11, { bullet: true });
    }
  }

  return new Blob([assemble(writer.pages)], { type: 'application/pdf' });
}

/** Starts a download of the guide PDF, named after the guide (for example "typhoon-guide.pdf"). */
export function downloadGuidePdf(guide: DisasterGuide) {
  const url = URL.createObjectURL(buildGuidePdf(guide));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${guide.topic}-guide.pdf`;
  document.body.append(link);
  link.click();
  link.remove();
  // Let the browser start the download before the URL is released.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
