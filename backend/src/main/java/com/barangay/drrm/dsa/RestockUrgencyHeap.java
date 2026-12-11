package com.barangay.drrm.dsa;

import com.barangay.drrm.model.InventoryItem;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

/**
 * Max-Heap prioritizing inventory items with the highest restocking deficit
 * (urgencyScore = lowStockThreshold - quantity).
 */
public class RestockUrgencyHeap {

    public static class RestockAlert {
        private final InventoryItem item;
        private final int urgencyScore;

        public RestockAlert(InventoryItem item, int urgencyScore) {
            this.item = item;
            this.urgencyScore = urgencyScore;
        }

        public InventoryItem getItem() {
            return item;
        }

        public int getUrgencyScore() {
            return urgencyScore;
        }
    }

    public static List<RestockAlert> getRestockQueue(List<InventoryItem> items) {
        PriorityQueue<RestockAlert> maxHeap = new PriorityQueue<>(
                Comparator.comparingInt(RestockAlert::getUrgencyScore).reversed()
                        .thenComparing(a -> a.getItem().getName(), String.CASE_INSENSITIVE_ORDER)
        );

        for (InventoryItem item : items) {
            int threshold = item.getLowStockThreshold() != null ? item.getLowStockThreshold() : 0;
            int qty = item.getQuantity() != null ? item.getQuantity() : 0;
            int deficit = threshold - qty;
            if (deficit >= 0 || qty <= 0) {
                maxHeap.offer(new RestockAlert(item, Math.max(0, deficit)));
            }
        }

        List<RestockAlert> ordered = new ArrayList<>(maxHeap.size());
        while (!maxHeap.isEmpty()) {
            ordered.add(maxHeap.poll());
        }
        return ordered;
    }
}
