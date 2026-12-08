
package com.barangay.drrm.service;

import com.barangay.drrm.dto.ReliefRequestQueueDTO;
import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.repository.ReliefRequestRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.ArrayList;
import java.time.Year;
import java.security.SecureRandom;

@Service
public class ReliefRequestService {

    private final ReliefRequestRepository reliefRequestRepository;
    private final SecureRandom random = new SecureRandom();

    public ReliefRequestService(
            ReliefRequestRepository reliefRequestRepository) {
        this.reliefRequestRepository = reliefRequestRepository;
    }

    // Get all requests sorted by priority and submission date
    public List<ReliefRequest> getAllRequests() {
        return reliefRequestRepository
                .findAllOrderByPriorityAndSubmission();
    }

    // Get request by ID
    public ReliefRequest getRequestById(Long id) {
        return reliefRequestRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Relief request not found"));
    }

    // Generate unique reference number
    private String generateReferenceNumber() {
        String referenceNumber;

        do {
            int randomNumber = random.nextInt(100000);

            referenceNumber = String.format(
                    "01-%05d-%04d",
                    randomNumber,
                    Year.now().getValue()
            );

        } while (
                reliefRequestRepository
                        .existsByReferenceNumber(referenceNumber)
        );

        return referenceNumber;
    }

    // Calculate priority and save request
    public ReliefRequest saveRequest(ReliefRequest request) {

        int vulnerabilityCount = 0;

        if (request.isPwd()) vulnerabilityCount++;
        if (request.isSeniorCitizen()) vulnerabilityCount++;
        if (request.isSingleParent()) vulnerabilityCount++;
        if (request.isPregnantOrLactating()) vulnerabilityCount++;

        if (vulnerabilityCount == 0) {
            request.setPriorityLevel("LOW");
        } else if (vulnerabilityCount == 1) {
            request.setPriorityLevel("MEDIUM");
        } else {
            request.setPriorityLevel("HIGH");
        }

        if (request.getId() == null
                && request.getReferenceNumber() == null) {
            request.setReferenceNumber(generateReferenceNumber());
        }

        return reliefRequestRepository.save(request);
    }

    // Generate dynamic queue positions
    public List<ReliefRequestQueueDTO> getQueue() {

        List<ReliefRequest> requests =
                reliefRequestRepository
                        .findAllOrderByPriorityAndSubmission();

        List<ReliefRequestQueueDTO> queue =
                new ArrayList<>();

        int position = 1;

        for (ReliefRequest request : requests) {

            queue.add(new ReliefRequestQueueDTO(
                    position,
                    request.getId(),
                    request.getReferenceNumber(),
                    request.getRepresentativeName(),
                    request.getPriorityLevel(),
                    request.getClaimStatus(),
                    request.getSubmittedAt()
            ));

            position++;
        }

        return queue;
    }
}