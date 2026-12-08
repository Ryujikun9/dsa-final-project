import downloadIcon from '../../../assets/dashboard/download.png';
import { DANGER_ZONES, SAFE_ZONES } from '../../../data/barangayMap';
import type { Map as LeafletMap } from 'leaflet';
import type { MapLayerKey, MapSize } from '../../../types/dashboard';
import { MAP_SIZES } from './mapSizes';
import { useState, type RefObject } from 'react';

type MapFormat = 'png' | 'pdf';

interface DownloadMapButtonProps {
  size: MapSize;
  mapViewRef: RefObject<HTMLDivElement | null>;
  mapRef: RefObject<LeafletMap | null>;
  visible: Readonly<Record<MapLayerKey, boolean>>;
}

function waitForImage(image: HTMLImageElement): Promise<void> {
  if (image.complete && image.naturalWidth > 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => reject(new Error('Map image did not finish loading')), 8000);
    image.onload = () => {
      window.clearTimeout(timeout);
      resolve();
    };
    image.onerror = () => {
      window.clearTimeout(timeout);
      reject(new Error('Map image could not be loaded'));
    };
  });
}

function drawPolygon(
  context: CanvasRenderingContext2D,
  map: LeafletMap,
  polygon: readonly (readonly [number, number])[],
  color: string,
) {
  const points = polygon.map(([latitude, longitude]) => map.latLngToContainerPoint([latitude, longitude]));
  if (points.length < 3) return;

  context.beginPath();
  context.moveTo(points[0].x, points[0].y);
  for (const point of points.slice(1)) context.lineTo(point.x, point.y);
  context.closePath();
  context.fillStyle = color;
  context.globalAlpha = 0.4;
  context.fill();
  context.globalAlpha = 1;
  context.strokeStyle = color;
  context.lineWidth = 1;
  context.stroke();
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Map image could not be created')), type, 0.92);
  });
}

async function createPdf(canvas: HTMLCanvasElement): Promise<Blob> {
  const image = await canvasToBlob(canvas, 'image/jpeg');
  const imageBytes = new Uint8Array(await image.arrayBuffer());
  const pageWidth = 595.28;
  const pageHeight = pageWidth * (canvas.height / canvas.width);
  const content = new TextEncoder().encode(`q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Im0 Do Q`);
  const objects: Uint8Array[] = [
    new TextEncoder().encode('<< /Type /Catalog /Pages 2 0 R >>'),
    new TextEncoder().encode('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'),
    new TextEncoder().encode(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`,
    ),
    new Uint8Array(),
    new TextEncoder().encode(`<< /Length ${content.length} >>\nstream\n${new TextDecoder().decode(content)}\nendstream`),
  ];

  const chunks: Uint8Array[] = [new TextEncoder().encode('%PDF-1.4\n')];
  const offsets = [0];
  let byteLength = chunks[0].length;

  for (let index = 0; index < objects.length; index += 1) {
    offsets.push(byteLength);
    const header = new TextEncoder().encode(`${index + 1} 0 obj\n`);
    const footer = new TextEncoder().encode('\nendobj\n');
    let body: Uint8Array;
    if (index === 3) {
      body = new TextEncoder().encode(
        `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imageBytes.length} >>\nstream\n`,
      );
      const endStream = new TextEncoder().encode('\nendstream');
      const objectBytes = [header, body, imageBytes, endStream, footer];
      chunks.push(...objectBytes);
      byteLength += objectBytes.reduce((length, part) => length + part.length, 0);
      continue;
    }
    body = objects[index];
    const objectBytes = [header, body, footer];
    chunks.push(...objectBytes);
    byteLength += objectBytes.reduce((length, part) => length + part.length, 0);
  }

  const xrefOffset = byteLength;
  const xref = [
    `xref\n0 ${offsets.length}\n`,
    '0000000000 65535 f \n',
    ...offsets.slice(1).map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`),
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`,
  ].join('');
  const xrefBytes = new TextEncoder().encode(xref);
  const pdfBuffer = new ArrayBuffer(byteLength + xrefBytes.length);
  const pdfBytes = new Uint8Array(pdfBuffer);
  let writeOffset = 0;
  for (const chunk of chunks) {
    pdfBytes.set(chunk, writeOffset);
    writeOffset += chunk.length;
  }
  pdfBytes.set(xrefBytes, writeOffset);
  return new Blob([pdfBuffer], { type: 'application/pdf' });
}

export function DownloadMapButton({ size, mapViewRef, mapRef, visible }: DownloadMapButtonProps) {
  const classes = MAP_SIZES[size];
  const [downloading, setDownloading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const downloadMap = async (format: MapFormat) => {
    const mapElement = mapViewRef.current?.querySelector<HTMLElement>('.leaflet-container');
    const map = mapRef.current;
    if (!mapElement || !map) return;

    setDownloading(true);
    setMenuOpen(false);
    try {
      const mapRect = mapElement.getBoundingClientRect();
      const scale = Math.max(1, window.devicePixelRatio || 1);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(mapRect.width * scale);
      canvas.height = Math.round(mapRect.height * scale);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas export is unavailable');
      context.scale(scale, scale);
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, mapRect.width, mapRect.height);

      const tiles = Array.from(mapElement.querySelectorAll<HTMLImageElement>('.leaflet-tile-container img.leaflet-tile'));
      await Promise.all(tiles.map(waitForImage));
      for (const tile of tiles) {
        const rect = tile.getBoundingClientRect();
        context.drawImage(
          tile,
          rect.left - mapRect.left,
          rect.top - mapRect.top,
          rect.width,
          rect.height,
        );
      }

      const rootStyles = getComputedStyle(document.documentElement);
      if (visible.safe) {
        const color = rootStyles.getPropertyValue('--color-zone-safe').trim();
        SAFE_ZONES.forEach((zone) => drawPolygon(context, map, zone.polygon, color));
      }
      if (visible.danger) {
        const color = rootStyles.getPropertyValue('--color-zone-danger').trim();
        DANGER_ZONES.forEach((zone) => drawPolygon(context, map, zone.polygon, color));
      }

      const markers = Array.from(mapElement.querySelectorAll<HTMLImageElement>('.leaflet-marker-pane img.leaflet-marker-icon'));
      await Promise.all(markers.map(waitForImage));
      for (const marker of markers) {
        const rect = marker.getBoundingClientRect();
        context.drawImage(
          marker,
          rect.left - mapRect.left,
          rect.top - mapRect.top,
          rect.width,
          rect.height,
        );
      }

      const blob = format === 'png'
        ? await canvasToBlob(canvas, 'image/png')
        : await createPdf(canvas);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `barangay-map-${new Date().toISOString().slice(0, 10)}.${format}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'The map could not be downloaded');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className={`absolute z-500 ${classes.download.split(' ').filter((value) => value.startsWith('right-') || value.startsWith('bottom-')).join(' ')}`}>
      {menuOpen && (
        <div role="menu" aria-label="Download map format" className="absolute right-0 bottom-full mb-2 min-w-40 overflow-hidden rounded-card bg-card py-1 text-left text-sm font-semibold text-ink shadow-raised">
          <button type="button" role="menuitem" disabled={downloading} onClick={() => void downloadMap('png')} className="block h-10 w-full cursor-pointer px-4 text-left hover:bg-surface disabled:opacity-50">
            Download as PNG
          </button>
          <button type="button" role="menuitem" disabled={downloading} onClick={() => void downloadMap('pdf')} className="block h-10 w-full cursor-pointer px-4 text-left hover:bg-surface disabled:opacity-50">
            Download as PDF
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        disabled={downloading}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-label={downloading ? 'Downloading map' : 'Choose map download format'}
        className={`flex cursor-pointer items-center bg-primary font-extrabold text-white shadow-raised hover:brightness-110 disabled:cursor-wait disabled:opacity-70 ${classes.download.replace(/(?:right-\S+|bottom-\S+)/g, '')}`}
      >
        <img src={downloadIcon} alt="" className={classes.downloadIcon} />
        {downloading ? 'Preparing Map…' : 'Download Map'}
      </button>
    </div>
  );
}
