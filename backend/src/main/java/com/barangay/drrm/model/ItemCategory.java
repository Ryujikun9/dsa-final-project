package com.barangay.drrm.model;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import java.util.Locale;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public enum ItemCategory {
    FOOD_AND_WATER("Food & Water"),
    MEDICAL("Medical Supplies"),
    RESCUE_GEAR("Rescue Gear"),
    CLOTHING("Clothing"),
    SHELTER_MATERIALS("Shelter Materials"),
    EQUIPMENT("Emergency Equipment");

    private static final Logger log = LoggerFactory.getLogger(ItemCategory.class);

    private static final Map<String, ItemCategory> LEGACY_ALIASES = Map.ofEntries(
            Map.entry("FOOD", FOOD_AND_WATER),
            Map.entry("WATER", FOOD_AND_WATER),
            Map.entry("BEVERAGES", FOOD_AND_WATER),
            Map.entry("BEVERAGE", FOOD_AND_WATER),
            Map.entry("FOOD_WATER", FOOD_AND_WATER),
            Map.entry("FOOD & WATER", FOOD_AND_WATER),
            Map.entry("MEDICAL_SUPPLIES", MEDICAL),
            Map.entry("MEDICAL SUPPLIES", MEDICAL),
            Map.entry("MEDICINE", MEDICAL),
            Map.entry("FIRST_AID", MEDICAL),
            Map.entry("RESCUE", RESCUE_GEAR),
            Map.entry("RESCUE GEAR", RESCUE_GEAR),
            Map.entry("SHELTER", SHELTER_MATERIALS),
            Map.entry("SHELTER MATERIALS", SHELTER_MATERIALS),
            Map.entry("HYGIENE", EQUIPMENT),
            Map.entry("EMERGENCY_EQUIPMENT", EQUIPMENT),
            Map.entry("EMERGENCY EQUIPMENT", EQUIPMENT),
            Map.entry("OTHER", EQUIPMENT),
            Map.entry("OTHERS", EQUIPMENT),
            Map.entry("GENERAL", EQUIPMENT)
    );

    private final String displayName;

    ItemCategory(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    /** Maps legacy or display category values stored in the database to {@link ItemCategory}. */
    public static ItemCategory fromDatabaseValue(String dbData) {
        if (dbData == null || dbData.isBlank()) {
            return null;
        }
        String normalized = dbData.trim().toUpperCase(Locale.ROOT);
        ItemCategory alias = LEGACY_ALIASES.get(normalized);
        if (alias != null) {
            return alias;
        }
        try {
            return ItemCategory.valueOf(normalized);
        } catch (IllegalArgumentException ex) {
            log.warn("Unknown inventory category '{}' in database; defaulting to EQUIPMENT", dbData);
            return EQUIPMENT;
        }
    }

    @Converter
    public static class JpaConverter implements AttributeConverter<ItemCategory, String> {
        @Override
        public String convertToDatabaseColumn(ItemCategory attribute) {
            return attribute == null ? null : attribute.name();
        }

        @Override
        public ItemCategory convertToEntityAttribute(String dbData) {
            return fromDatabaseValue(dbData);
        }
    }
}
