package com.barangay.drrm.model;

import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "first_aid_procedures")
public class FirstAidProcedure {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Topic name shown on the card and popup, e.g. "Wounded and Bleeding"
    @Column(name = "title", nullable = false)
    private String title;

    // "Step-by-Step Care" section. Each item is one line: "Heading: details"
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "first_aid_steps",
            joinColumns = @JoinColumn(name = "procedure_id"))
    @OrderColumn(name = "position")
    @Column(name = "item", nullable = false, columnDefinition = "TEXT")
    private List<String> steps = new ArrayList<>();

    // "DO's" section
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "first_aid_dos",
            joinColumns = @JoinColumn(name = "procedure_id"))
    @OrderColumn(name = "position")
    @Column(name = "item", nullable = false, columnDefinition = "TEXT")
    private List<String> dos = new ArrayList<>();

    // "DON'Ts" section
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "first_aid_donts",
            joinColumns = @JoinColumn(name = "procedure_id"))
    @OrderColumn(name = "position")
    @Column(name = "item", nullable = false, columnDefinition = "TEXT")
    private List<String> donts = new ArrayList<>();

    // Order of the cards in the First Aid list
    @Column(name = "display_order", nullable = false)
    private Integer displayOrder;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    // Required by JPA
    public FirstAidProcedure() {
    }

    public FirstAidProcedure(String title, List<String> steps,
                             List<String> dos, List<String> donts,
                             Integer displayOrder) {
        this.title = title;
        this.steps = steps;
        this.dos = dos;
        this.donts = donts;
        this.displayOrder = displayOrder;
        this.isActive = true;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public List<String> getSteps() {
        return steps;
    }

    public void setSteps(List<String> steps) {
        this.steps = steps;
    }

    public List<String> getDos() {
        return dos;
    }

    public void setDos(List<String> dos) {
        this.dos = dos;
    }

    public List<String> getDonts() {
        return donts;
    }

    public void setDonts(List<String> donts) {
        this.donts = donts;
    }

    public Integer getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(Integer displayOrder) {
        this.displayOrder = displayOrder;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }
}