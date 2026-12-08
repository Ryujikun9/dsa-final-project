interface HeapEntry<T> {
  priority: number;
  value: T;
}

/**
 * Binary min-heap: the entry with the smallest priority is always at index 0.
 * push and pop are O(log n); this is the priority queue Dijkstra needs.
 */
export class MinHeap<T> {
  private readonly items: HeapEntry<T>[] = [];

  get size(): number {
    return this.items.length;
  }

  push(value: T, priority: number): void {
    const items = this.items;
    items.push({ priority, value });
    let child = items.length - 1;
    while (child > 0) {
      const parent = (child - 1) >> 1;
      if (items[parent].priority <= items[child].priority) break;
      [items[parent], items[child]] = [items[child], items[parent]];
      child = parent;
    }
  }

  /** Removes and returns the entry with the smallest priority, or undefined when empty. */
  pop(): HeapEntry<T> | undefined {
    const items = this.items;
    const top = items[0];
    const last = items.pop();
    if (top === undefined || last === undefined) return undefined;
    if (items.length === 0) return top;

    items[0] = last;
    let parent = 0;
    for (;;) {
      const left = parent * 2 + 1;
      const right = left + 1;
      let smallest = parent;
      if (left < items.length && items[left].priority < items[smallest].priority) smallest = left;
      if (right < items.length && items[right].priority < items[smallest].priority) smallest = right;
      if (smallest === parent) break;
      [items[parent], items[smallest]] = [items[smallest], items[parent]];
      parent = smallest;
    }
    return top;
  }
}
