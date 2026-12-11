package com.barangay.drrm.model;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.OffsetDateTime;

@Entity
@Table(name = "inventory_items")
public class InventoryItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "sku", nullable = false, unique = true, length = 64)
    private String sku;

    @Column(name = "name", nullable = false, length = 255)
    private String name;

    @Convert(converter = ItemCategory.JpaConverter.class)
    @Column(name = "category", nullable = false, length = 64)
    private ItemCategory category;

    @Column(name = "quantity", nullable = false)
    private Integer quantity = 0;

    @Column(name = "unit", nullable = false, length = 32)
    private String unit = "pcs";

    @Column(name = "low_stock_threshold", nullable = false)
    private Integer lowStockThreshold = 10;

    @Column(name = "expiration_date")
    private LocalDate expirationDate;

    @Column(name = "supplier", length = 255)
    private String supplier;

    /** Category as picked in the admin form (Food, Beverages, Medicine, ...); {@link #category} keeps the stock group. */
    @Column(name = "display_category", length = 64)
    private String displayCategory;

    @Column(name = "subcategory", length = 128)
    private String subcategory;

    @Column(name = "subtype", length = 128)
    private String subtype;

    @Column(name = "brand", length = 128)
    private String brand;

    @Convert(converter = ItemStatus.JpaConverter.class)
    @Column(name = "status", nullable = false, length = 32)
    private ItemStatus status = ItemStatus.AVAILABLE;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    public InventoryItem() {
    }

    public InventoryItem(String sku, String name, ItemCategory category, Integer quantity,
                         String unit, Integer lowStockThreshold, LocalDate expirationDate, String supplier) {
        this.sku = sku;
        this.name = name;
        this.category = category;
        this.quantity = (quantity != null) ? quantity : 0;
        this.unit = (unit != null && !unit.isBlank()) ? unit : "pcs";
        this.lowStockThreshold = (lowStockThreshold != null) ? lowStockThreshold : 10;
        this.expirationDate = expirationDate;
        this.supplier = supplier;
        this.recalculateStatus();
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = OffsetDateTime.now();
        this.updatedAt = OffsetDateTime.now();
        recalculateStatus();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = OffsetDateTime.now();
        recalculateStatus();
    }

    public void recalculateStatus() {
        LocalDate today = LocalDate.now();
        if (this.status == ItemStatus.DEPLOYED || this.status == ItemStatus.ARCHIVED) {
            return;
        }
        if (expirationDate != null && (expirationDate.isBefore(today) || expirationDate.isEqual(today))) {
            this.status = ItemStatus.EXPIRED;
        } else if (quantity == null || quantity <= 0) {
            this.status = ItemStatus.OUT_OF_STOCK;
        } else if (lowStockThreshold != null && lowStockThreshold > 0 && quantity <= Math.max(1, lowStockThreshold / 2)) {
            this.status = ItemStatus.RESTOCK_NEEDED;
        } else if (lowStockThreshold != null && lowStockThreshold > 0 && quantity <= lowStockThreshold) {
            this.status = ItemStatus.LOW_STOCK;
        } else {
            this.status = ItemStatus.AVAILABLE;
        }
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getSku() {
        return sku;
    }

    public void setSku(String sku) {
        this.sku = sku;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public ItemCategory getCategory() {
        return category;
    }

    public void setCategory(ItemCategory category) {
        this.category = category;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
        recalculateStatus();
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    public Integer getLowStockThreshold() {
        return lowStockThreshold;
    }

    public void setLowStockThreshold(Integer lowStockThreshold) {
        this.lowStockThreshold = lowStockThreshold;
        recalculateStatus();
    }

    public LocalDate getExpirationDate() {
        return expirationDate;
    }

    public void setExpirationDate(LocalDate expirationDate) {
        this.expirationDate = expirationDate;
        recalculateStatus();
    }

    public String getSupplier() {
        return supplier;
    }

    public void setSupplier(String supplier) {
        this.supplier = supplier;
    }

    public ItemStatus getStatus() {
        return status;
    }

    public void setStatus(ItemStatus status) {
        this.status = status;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }

    public String getDisplayCategory() {
        return displayCategory;
    }

    public void setDisplayCategory(String displayCategory) {
        this.displayCategory = displayCategory;
    }

    public String getSubcategory() {
        return subcategory;
    }

    public void setSubcategory(String subcategory) {
        this.subcategory = subcategory;
    }

    public String getSubtype() {
        return subtype;
    }

    public void setSubtype(String subtype) {
        this.subtype = subtype;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }
}
