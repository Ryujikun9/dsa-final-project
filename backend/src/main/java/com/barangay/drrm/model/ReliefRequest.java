
package com.barangay.drrm.model;

import jakarta.persistence.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "relief_requests")
public class ReliefRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String referenceNumber;

    @Column(nullable = false)
    private String representativeName;

    @Column(nullable = false)
    private String contactNumber;

    // Vulnerability information of the representative
    @Column(nullable = false)
    private boolean pwd = false;

    @Column(nullable = false)
    private boolean seniorCitizen = false;

    @Column(nullable = false)
    private boolean singleParent = false;

    @Column(nullable = false)
    private boolean pregnantOrLactating = false;

    @Column(nullable = false)
    private String priorityLevel;

    @Column(nullable = false)
    private Integer queueNumber;

    @Column(nullable = false)
    private String claimStatus = "UNCLAIMED";

    @Column(nullable = false)
    private OffsetDateTime submittedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "distribution_id", nullable = false)
    private ReliefDistribution distribution;

    public ReliefRequest() {
    }

    @PrePersist
    protected void onCreate() {
        if (submittedAt == null) {
            submittedAt = OffsetDateTime.now();
        }

        if (claimStatus == null) {
            claimStatus = "UNCLAIMED";
        }
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public String getReferenceNumber() {
        return referenceNumber;
    }

    public void setReferenceNumber(String referenceNumber) {
        this.referenceNumber = referenceNumber;
    }

    public String getRepresentativeName() {
        return representativeName;
    }

    public void setRepresentativeName(String representativeName) {
        this.representativeName = representativeName;
    }

    public String getContactNumber() {
        return contactNumber;
    }

    public void setContactNumber(String contactNumber) {
        this.contactNumber = contactNumber;
    }

    public boolean isPwd() {
        return pwd;
    }

    public void setPwd(boolean pwd) {
        this.pwd = pwd;
    }

    public boolean isSeniorCitizen() {
        return seniorCitizen;
    }

    public void setSeniorCitizen(boolean seniorCitizen) {
        this.seniorCitizen = seniorCitizen;
    }

    public boolean isSingleParent() {
        return singleParent;
    }

    public void setSingleParent(boolean singleParent) {
        this.singleParent = singleParent;
    }

    public boolean isPregnantOrLactating() {
        return pregnantOrLactating;
    }

    public void setPregnantOrLactating(boolean pregnantOrLactating) {
        this.pregnantOrLactating = pregnantOrLactating;
    }

    public String getPriorityLevel() {
        return priorityLevel;
    }

    public void setPriorityLevel(String priorityLevel) {
        this.priorityLevel = priorityLevel;
    }

    public Integer getQueueNumber() {
        return queueNumber;
    }

    public void setQueueNumber(Integer queueNumber) {
        this.queueNumber = queueNumber;
    }

    public String getClaimStatus() {
        return claimStatus;
    }

    public void setClaimStatus(String claimStatus) {
        this.claimStatus = claimStatus;
    }

    public OffsetDateTime getSubmittedAt() {
        return submittedAt;
    }

    public void setSubmittedAt(OffsetDateTime submittedAt) {
        this.submittedAt = submittedAt;
    }

    public ReliefDistribution getDistribution() {
        return distribution;
    }

    public void setDistribution(ReliefDistribution distribution) {
        this.distribution = distribution;
    }
}
