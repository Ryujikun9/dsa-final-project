import type { EvacuationCenter, LatLng } from './dashboard';

/** An evacuation center plus what routing needs to know about it. */
export interface EvacuationSite extends EvacuationCenter {
  /** Key of the ROAD_NODES entry where this center joins the road graph. */
  roadNode: string;
  /** Street named in the route summary. */
  via: string;
}

/** A center with its distance worked out along the roads from the user's location. */
export interface RoutedCenter extends EvacuationSite {
  walkMinutes: number;
  /** Points to draw: the user, each road node on the shortest path, then the center. */
  path: LatLng[];
}
