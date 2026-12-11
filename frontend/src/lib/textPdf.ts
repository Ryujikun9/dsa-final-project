/**
 * Builds a simple text-only PDF (A4, Helvetica) in the browser, with word wrap and page breaks.
 * No library: the standard Helvetica fonts are built into every PDF reader, so nothing is embedded.
 */

export interface PdfBlock {
  text: string;
  size?: number;
  bold?: boolean;
  /** Extra left indent in points. */
  indent?: number;
  /** Draws a bullet before the first line, hanging the wrapped lines under the text. */
  bullet?: boolean;
  /** Space above the block in points. */
  spaceBefore?: number;
}

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 56;
const BULLET_INDENT = 14;

/** Approximate Helvetica advance widths (in ems), close enough for wrapping. */
function charWidth(ch: string, bold: boolean): number {
  let w: number;
  if (ch === ' ') w = 0.278;
  else if ("il.,'|!:;`".includes(ch)) w = 0.24;
  else if ('fjtrI()[]-'.includes(ch)) w = 0.34;
  else if ('mwMW'.includes(ch)) w = 0.85;
  else if (/[A-Z]/.test(ch)) w = 0.68;
  else if (/[0-9]/.test(ch)) w = 0.556;
  else w = 0.53;
  return bold ? w * 1.06 : w;
}

function textWidth(text: string, size: number, bold: boolean): number {
  let ems = 0;
  for (let i = 0; i < text.length; i += 1) ems += charWidth(text.charAt(i), bold);
  return ems * size;
}

/** PDF standard fonts use a Latin-1-like encoding: swap typographic characters for plain ones. */
function toLatin1(text: string): string {
  return text
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/•/g, '-')
    .replace(/[^\x20-\xff]/g, '');
}

const escape = (text: string) => text.replace(/[\\()]/g, (ch) => `\\${ch}`);

function wrap(text: string, size: number, bold: boolean, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && textWidth(candidate, size, bold) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Lays the blocks out on as many pages as needed and returns the PDF file. */
export function buildTextPdf(blocks: readonly PdfBlock[]): Blob {
  const pages: string[] = [];
  let ops: string[] = [];
  let y = PAGE_H - MARGIN;

  const newPage = () => {
    pages.push(ops.join('\n'));
    ops = [];
    y = PAGE_H - MARGIN;
  };

  for (const block of blocks) {
    const size = block.size ?? 10.5;
    const bold = block.bold ?? false;
    const leading = size * 1.35;
    const left = MARGIN + (block.indent ?? 0);
    const textLeft = left + (block.bullet ? BULLET_INDENT : 0);
    const lines = wrap(toLatin1(block.text), size, bold, PAGE_W - MARGIN - textLeft);

    y -= block.spaceBefore ?? 0;
    lines.forEach((line, index) => {
      if (y - leading < MARGIN) newPage();
      y -= leading;
      const font = bold ? 'F2' : 'F1';
      if (block.bullet && index === 0) ops.push(`BT /F1 ${size} Tf ${left} ${y.toFixed(2)} Td (-) Tj ET`);
      ops.push(`BT /${font} ${size} Tf ${textLeft} ${y.toFixed(2)} Td (${escape(line)}) Tj ET`);
    });
  }
  pages.push(ops.join('\n'));

  // Objects: 1 catalog, 2 page tree, 3 Helvetica, 4 Helvetica-Bold, then a page and its content per page.
  const objects: string[] = [];
  const pageIds = pages.map((_, i) => 5 + i * 2);
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`;
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  pages.forEach((content, i) => {
    const pageId = pageIds[i];
    objects[pageId] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${pageId + 1} 0 R >>`;
    objects[pageId + 1] = `<< /Length ${latin1Bytes(content).length} >>\nstream\n${content}\nendstream`;
  });

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (let id = 1; id < objects.length; id += 1) {
    offsets[id] = latin1Bytes(pdf).length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xrefAt = latin1Bytes(pdf).length;
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id += 1) pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF`;

  return new Blob([latin1Bytes(pdf)], { type: 'application/pdf' });
}

/** One byte per character (the text was already reduced to Latin-1). */
function latin1Bytes(text: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(new ArrayBuffer(text.length));
  for (let i = 0; i < text.length; i += 1) bytes[i] = text.charCodeAt(i) & 0xff;
  return bytes;
}

/** Saves a Blob as a file through a temporary link. */
export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
