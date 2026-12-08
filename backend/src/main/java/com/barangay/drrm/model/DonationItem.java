package com.barangay.drrm.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "donation_items")
@Getter
@Setter
@NoArgsConstructor
public class DonationItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;        // "Potable Drinking Water (6L Gallons)"

    private String category;    // FOOD, WATER, MEDICAL, SHELTER, HYGIENE

    @Column(nullable = false)
    private Integer quantity;   // 350

    private String unit;        // "gallons", "kits", "packs"

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sponsor_id")
    private Sponsor sponsor;

    public DonationItem(String name, String category, Integer quantity, String unit) {
        this.name = name;
        this.category = category;
        this.quantity = quantity;
        this.unit = unit;
    }
}
