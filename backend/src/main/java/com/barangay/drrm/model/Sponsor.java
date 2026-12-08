package com.barangay.drrm.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "sponsors")
@Getter
@Setter
@NoArgsConstructor
public class Sponsor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Short id the frontend uses to pick the logo: "dswd", "redcross", "smfoundation"
    @Column(nullable = false, unique = true)
    private String code;

    @Column(nullable = false)
    private String name;          // "Philippine Red Cross"

    private String description;   // "Philippine Red Cross - Camarines Sur Chapter"

    @OneToMany(mappedBy = "sponsor", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DonationItem> items = new ArrayList<>();

    public Sponsor(String code, String name, String description) {
        this.code = code;
        this.name = name;
        this.description = description;
    }

    public void addItem(DonationItem item) {
        item.setSponsor(this);
        items.add(item);
    }
}
