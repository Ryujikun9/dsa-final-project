package com.barangay.drrm.service;

import com.barangay.drrm.model.InventoryItem;
import com.barangay.drrm.model.ItemCategory;

import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Categories of sponsor donations. They follow the Inventory item a donation is linked to, using the same
 * groups as Inventory > Items: Food, Beverages, Medical, Rescue Gear, Medicine, Others.
 */
public final class SponsorCategories {

    private SponsorCategories() {
    }

    /** Stored key -> label shown in Inventory (and on the public View All Goods tags). */
    public static final Map<String, String> LABELS = new LinkedHashMap<>();

    static {
        LABELS.put("FOOD", "Food");
        LABELS.put("BEVERAGES", "Beverages");
        LABELS.put("MEDICAL", "Medical");
        LABELS.put("RESCUE_GEAR", "Rescue Gear");
        LABELS.put("MEDICINE", "Medicine");
        LABELS.put("OTHERS", "Others");
    }

    /** The category of a donation linked to this Inventory item. */
    public static String fromInventory(InventoryItem item) {
        // 1) the Category picked in the Inventory item form ("Food", "Beverages", ...)
        String picked = item.getDisplayCategory();
        if (picked != null) {
            for (Map.Entry<String, String> entry : LABELS.entrySet()) {
                if (entry.getValue().equalsIgnoreCase(picked.trim())) return entry.getKey();
            }
        }
        // 2) older items without one: the stock group, like Inventory's own fallback
        ItemCategory group = item.getCategory();
        if (group == ItemCategory.FOOD_AND_WATER) return "FOOD";
        if (group == ItemCategory.MEDICAL) return "MEDICAL";
        if (group == ItemCategory.RESCUE_GEAR) return "RESCUE_GEAR";
        return "OTHERS";
    }

    /** Older saved values (WATER, HYGIENE, SHELTER) mapped onto the Inventory groups. */
    public static String normalize(String stored) {
        String key = stored == null ? "" : stored.trim().toUpperCase(Locale.ROOT).replace(' ', '_');
        if (LABELS.containsKey(key)) return key;
        return switch (key) {
            case "WATER" -> "BEVERAGES";
            case "FOOD_AND_WATER" -> "FOOD";
            default -> "OTHERS"; // HYGIENE, SHELTER, anything else
        };
    }
}
