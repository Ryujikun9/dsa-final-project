package com.barangay.drrm.controller;

import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.repository.ReliefRequestRepository;
import com.barangay.drrm.service.QueueOrderService;
import com.barangay.drrm.service.ReliefBatchService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.util.regex.Pattern;

/**
 * Search a relief request by its reference number, e.g. 01-00245-2025.
 * GET /api/relief-requests/reference/{referenceNumber}
 *   200 -> the request
 *   400 -> the reference number is not in the 01-00245-2025 format
 *   404 -> no request has that reference number
 */
@RestController
@RequestMapping("/api/relief-requests")
public class ReliefRequestSearchController {

    // Same format as ReliefRequestService.generateReferenceNumber(): "01-%05d-%04d"
    private static final Pattern REFERENCE_FORMAT = Pattern.compile("\\d{2}-\\d{5}-\\d{4}");

    private final ReliefRequestRepository reliefRequestRepository;
    private final QueueOrderService queueOrder;
    private final ReliefBatchService batches;

    public ReliefRequestSearchController(ReliefRequestRepository reliefRequestRepository,
                                         QueueOrderService queueOrder,
                                         ReliefBatchService batches) {
        this.reliefRequestRepository = reliefRequestRepository;
        this.queueOrder = queueOrder;
        this.batches = batches;
    }

    /** What the frontend receives (matches frontend/src/services/reliefRequests.ts). */
    public record ReferenceSearchResult(
            String referenceNumber,
            String priorityLevel,
            String claimStatus,
            Integer queueNumber,
            LocalDate distributionDate,
            LocalTime scheduleTime,
            String site,
            OffsetDateTime submittedAt) {
    }

    @GetMapping("/reference/{referenceNumber}")
    public ResponseEntity<ReferenceSearchResult> findByReference(@PathVariable String referenceNumber) {
        String reference = referenceNumber.trim();
        if (!REFERENCE_FORMAT.matcher(reference).matches()) {
            return ResponseEntity.badRequest().build();
        }

        return reliefRequestRepository.findByReferenceNumber(reference)
                .map(this::toResult)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    private ReferenceSearchResult toResult(ReliefRequest request) {
        ReliefBatchService.Schedule schedule = ReliefBatchService.scheduleFor(request, batches.batchesByNumber());
        return new ReferenceSearchResult(
                request.getReferenceNumber(),
                request.getPriorityLevel(),
                request.getClaimStatus(),
                // Current place in line (null once claimed)
                queueOrder.queueNumberOf(request.getReferenceNumber()),
                schedule.date(),
                schedule.time(),
                schedule.site(),
                request.getSubmittedAt());
    }
}
