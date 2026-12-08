import type { LatLng } from '../../types/dashboard';
import { haversineKm } from '../geo';
import { MinHeap } from './minHeap';

export interface Edge {
  to: string;
  weightKm: number;
}

/** Adjacency list: node id -> the roads that leave it. */
export type Graph = ReadonlyMap<string, readonly Edge[]>;

/** Builds an undirected graph. Each road's weight is the straight-line length between its two nodes. */
export function buildGraph(
  nodes: Readonly<Record<string, LatLng>>,
  edges: readonly (readonly [string, string])[],
): Graph {
  const graph = new Map<string, Edge[]>();
  for (const id of Object.keys(nodes)) graph.set(id, []);
  for (const [a, b] of edges) {
    const weightKm = haversineKm(nodes[a], nodes[b]);
    graph.get(a)?.push({ to: b, weightKm });
    graph.get(b)?.push({ to: a, weightKm });
  }
  return graph;
}

export interface ShortestPaths {
  source: string;
  /** Shortest distance from the source to every node (Infinity when unreachable). */
  distKm: Map<string, number>;
  /** For each node, the node before it on its shortest path. */
  previous: Map<string, string>;
}

/**
 * Dijkstra's algorithm with a binary min-heap: O((V + E) log V).
 * One run from the source gives the shortest path to every node, so all evacuation
 * centers are ranked by walking distance with a single call.
 */
export function dijkstra(graph: Graph, source: string): ShortestPaths {
  const distKm = new Map<string, number>();
  const previous = new Map<string, string>();
  for (const id of graph.keys()) distKm.set(id, Infinity);
  distKm.set(source, 0);

  const queue = new MinHeap<string>();
  queue.push(source, 0);

  for (let entry = queue.pop(); entry !== undefined; entry = queue.pop()) {
    const { value: node, priority } = entry;
    // The heap can hold an older, longer entry for a node that was improved later: skip it.
    if (priority > (distKm.get(node) ?? Infinity)) continue;

    for (const edge of graph.get(node) ?? []) {
      const candidate = priority + edge.weightKm;
      if (candidate < (distKm.get(edge.to) ?? Infinity)) {
        distKm.set(edge.to, candidate);
        previous.set(edge.to, node);
        queue.push(edge.to, candidate);
      }
    }
  }
  return { source, distKm, previous };
}

/** Node ids from the source to the target, in order. Empty when the target cannot be reached. */
export function pathTo(paths: ShortestPaths, target: string): string[] {
  if (!Number.isFinite(paths.distKm.get(target) ?? Infinity)) return [];
  const path = [target];
  let current = target;
  while (current !== paths.source) {
    const before = paths.previous.get(current);
    if (before === undefined) return [];
    path.push(before);
    current = before;
  }
  return path.reverse();
}
