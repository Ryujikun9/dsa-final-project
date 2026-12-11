package com.barangay.drrm.model;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public enum ItemStatus {
    AVAILABLE("Available / In Stock"),
    LOW_STOCK("Low Stock"),
    RESTOCK_NEEDED("Restock Needed"),
    OUT_OF_STOCK("Out of Stock"),
    DEPLOYED("Deployed"),
    EXPIRED("Expired"),
    /** Taken off the active list (Inventory > Archive). Kept as is; stock rules don't change it. */
    ARCHIVED("Archived");

    private static final Logger log = LoggerFactory.getLogger(ItemStatus.class);

    private final String label;

    ItemStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    /**
     * Reads a status saved in the shared database. An unknown value (for example one written by a teammate's
     * newer code) no longer stops the backend from starting: it is logged and read as AVAILABLE, and the
     * item's real status is worked out again from its stock the next time it is saved.
     */
    public static ItemStatus fromDatabaseValue(String dbData) {
        if (dbData == null || dbData.isBlank()) {
            return AVAILABLE;
        }
        String normalized = dbData.trim().toUpperCase(Locale.ROOT).replace(' ', '_');
        try {
            return ItemStatus.valueOf(normalized);
        } catch (IllegalArgumentException ex) {
            log.warn("Unknown inventory status '{}' in database; reading it as AVAILABLE", dbData);
            return AVAILABLE;
        }
    }

    @Converter
    public static class JpaConverter implements AttributeConverter<ItemStatus, String> {
        @Override
        public String convertToDatabaseColumn(ItemStatus attribute) {
            return attribute == null ? null : attribute.name();
        }

        @Override
        public ItemStatus convertToEntityAttribute(String dbData) {
            return fromDatabaseValue(dbData);
        }
    }
}
