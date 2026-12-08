import downloadIcon from '../../../assets/dashboard/download.png';
import type { MapSize } from '../../../types/dashboard';
import { MAP_SIZES } from './mapSizes';
import { useState, type RefObject } from 'react';

interface DownloadMapButtonProps {
  size: MapSize;
  mapViewRef: RefObject<HTMLDivElement | null>;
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

function cloneSvgWithStyles(svg: SVGSVGElement): SVGSVGElement {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const sourceElements = [svg, ...Array.from(svg.querySelectorAll('*'))];
  const clonedElements = [clone, ...Array.from(clone.querySelectorAll('*'))];

  sourceElements.forEach((source, index) => {
    const target = clonedElements[index];
    if (!(source instanceof Element) || !(target instanceof Element)) return;
    const styles = window.getComputedStyle(source);
    for (const property of ['fill', 'stroke', 'stroke-width', 'stroke-opacity', 'fill-opacity', 'opacity']) {
      const value = styles.getPropertyValue(property);
      if (value) target.setAttribute(property, value);
    }
  });
  return clone;
}

function svgToImage(svg: SVGSVGElement, rect: DOMRect): Promise<HTMLImageElement> {
  const clone = cloneSvgWithStyles(svg);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(rect.width));
  clone.setAttribute('height', String(rect.height));
  const markup = new XMLSerializer().serializeToString(clone);
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }));

  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Map overlays could not be rendered'));
    };
    image.src = url;
  });
}

export function DownloadMapButton({ size, mapViewRef }: DownloadMapButtonProps) {
  const classes = MAP_SIZES[size];
  const [downloading, setDownloading] = useState(false);

  const handleClick = async () => {
    const mapElement = mapViewRef.current?.querySelector<HTMLElement>('.leaflet-container');
    if (!mapElement) return;

    setDownloading(true);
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

      const overlay = mapElement.querySelector<SVGSVGElement>('.leaflet-overlay-pane svg');
      if (overlay) {
        const rect = overlay.getBoundingClientRect();
        const image = await svgToImage(overlay, rect);
        context.drawImage(image, rect.left - mapRect.left, rect.top - mapRect.top, rect.width, rect.height);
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

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => result ? resolve(result) : reject(new Error('Map image could not be created')), 'image/png');
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `barangay-map-${new Date().toISOString().slice(0, 10)}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'The map could not be downloaded');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={downloading}
      aria-label={downloading ? 'Downloading map' : 'Download map as PNG'}
      className={`absolute z-500 flex cursor-pointer items-center bg-primary font-extrabold text-white shadow-raised hover:brightness-110 ${classes.download}`}
    >
      <img src={downloadIcon} alt="" className={classes.downloadIcon} />
      Download Map
    </button>
  );
}
