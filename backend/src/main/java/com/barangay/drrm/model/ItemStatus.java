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
    ARCHIVED("Archived");

    private static final Logger log = LoggerFactory.getLogger(ItemStatus.class);

    private final String label;

    ItemStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    /** Maps status values stored in the database (including legacy values) to {@link ItemStatus}. */
    public static ItemStatus fromDatabaseValue(String dbData) {
        if (dbData == null || dbData.isBlank()) {
            return AVAILABLE;
        }
        String normalized = dbData.trim().toUpperCase(Locale.ROOT);
        try {
            return ItemStatus.valueOf(normalized);
        } catch (IllegalArgumentException ex) {
            log.warn("Unknown inventory status '{}' in database; defaulting to AVAILABLE", dbData);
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
