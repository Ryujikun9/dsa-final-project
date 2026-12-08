import { useCallback, useRef, useState } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import { useEffect } from 'react';
import { MAP_CENTER, MAP_ZOOM } from '../../../data/barangayMap';
import type { MapLayerKey, MapSize } from '../../../types/dashboard';
import { DownloadMapButton } from './DownloadMapButton';
import '../../../lib/map/leafletPatches';
import { MAP_ATTRIBUTION, MAP_TILE_URL } from '../../../lib/map/mapConfig';
import { MapLayersControl } from './MapLayersControl';
import { MapZoomControls } from './MapZoomControls';
import { ZoneLayers } from './ZoneLayers';

function MapReference({ onReady }: { onReady: (map: LeafletMap | null) => void }) {
  const map = useMap();
  useEffect(() => {
    onReady(map);
    return () => onReady(null);
  }, [map, onReady]);
  return null;
}

interface BarangayMapViewProps {
  size: MapSize;
}

/** The interactive map with its controls. Map Layers open state and zone checkboxes are local state. */
export function BarangayMapView({ size }: BarangayMapViewProps) {
  const mapViewRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const setMapRef = useCallback((map: LeafletMap | null) => {
    mapRef.current = map;
  }, []);
  const [layersOpen, setLayersOpen] = useState(false);
  const [visible, setVisible] = useState<Record<MapLayerKey, boolean>>({
    safe: false,
    danger: false,
    evacuation: false,
  });

  const toggleLayer = (key: MapLayerKey) => setVisible((current) => ({ ...current, [key]: !current[key] }));

  return (
    <div ref={mapViewRef} className="relative size-full">
      <MapContainer center={MAP_CENTER} zoom={MAP_ZOOM} zoomControl={false} className="size-full">
        <TileLayer attribution={MAP_ATTRIBUTION} url={MAP_TILE_URL} crossOrigin="anonymous" />
        <MapReference onReady={setMapRef} />
        <ZoneLayers visible={visible} />
        <MapZoomControls size={size} />
      </MapContainer>
      <MapLayersControl
        size={size}
        open={layersOpen}
        onToggleOpen={() => setLayersOpen((open) => !open)}
        visible={visible}
        onToggleLayer={toggleLayer}
      />
      <DownloadMapButton size={size} mapViewRef={mapViewRef} mapRef={mapRef} visible={visible} />
    </div>
  );
}
