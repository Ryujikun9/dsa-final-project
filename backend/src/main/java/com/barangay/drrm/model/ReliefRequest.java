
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

    // Getters and setters
}
