
package com.barangay.drrm.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "sponsors")
public class Sponsor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String description;

    private String logoUrl;

    @OneToMany(
        mappedBy = "sponsor",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private List<DonationItem> packages = new ArrayList<>();

    public Sponsor() {
    }

    public Sponsor(String name, String description, String logoUrl) {
        this.name = name;
        this.description = description;
        this.logoUrl = logoUrl;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getLogoUrl() {
        return logoUrl;
    }

    public void setLogoUrl(String logoUrl) {
        this.logoUrl = logoUrl;
    }

    public List<DonationItem> getPackages() {
        return packages;
    }

    public void setPackages(List<DonationItem> packages) {
        this.packages = packages;
    }
}
