
package com.barangay.drrm.dto;

import java.time.OffsetDateTime;

public class ReliefRequestQueueDTO {

    private Integer queuePosition;
    private Long id;
    private String referenceNumber;
    private String representativeName;
    private String priorityLevel;
    private String claimStatus;
    private OffsetDateTime submittedAt;

    public ReliefRequestQueueDTO(
            Integer queuePosition,
            Long id,
            String referenceNumber,
            String representativeName,
            String priorityLevel,
            String claimStatus,
            OffsetDateTime submittedAt) {

        this.queuePosition = queuePosition;
        this.id = id;
        this.referenceNumber = referenceNumber;
        this.representativeName = representativeName;
        this.priorityLevel = priorityLevel;
        this.claimStatus = claimStatus;
        this.submittedAt = submittedAt;
    }

    public Integer getQueuePosition() {
        return queuePosition;
    }

    public Long getId() {
        return id;
    }

    public String getReferenceNumber() {
        return referenceNumber;
    }

    public String getRepresentativeName() {
        return representativeName;
    }

    public String getPriorityLevel() {
        return priorityLevel;
    }

    public String getClaimStatus() {
        return claimStatus;
    }

    public OffsetDateTime getSubmittedAt() {
        return submittedAt;
    }
}
