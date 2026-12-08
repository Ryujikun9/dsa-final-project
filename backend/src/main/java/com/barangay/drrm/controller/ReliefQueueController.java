package com.barangay.drrm.controller;

import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.repository.ReliefRequestRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.PriorityQueue;

/**
 * Public queue shown on the Relief Goods Distribution page.
 * GET /api/relief-requests/queue
 *
 * Lists requests that are still UNCLAIMED, in serving order:
 *   1. priority  HIGH -> MEDIUM -> LOW
 *   2. then first come, first served (earliest submittedAt first)
 *
 * Only public fields are returned: no names, contact numbers or ID files.
 */
@RestController
@RequestMapping("/api/relief-requests")
public class ReliefQueueController {

    private final ReliefRequestRepository reliefRequestRepository;

    public ReliefQueueController(ReliefRequestRepository reliefRequestRepository) {
        this.reliefRequestRepository = reliefRequestRepository;
    }

    /** One row of the public queue (matches frontend/src/services/reliefRequests.ts). */
    public record QueueEntryView(
            String referenceNumber,
            String priorityLevel,
            Integer queueNumber,
            LocalDate scheduleDate,
            LocalTime scheduleTime,
            String site) {
    }

    /** HIGH = 0, MEDIUM = 1, LOW / anything else = 2. Lower is served first. */
    static int priorityRank(String level) {
        if (level == null) return 2;
        return switch (level.toUpperCase(Locale.ROOT)) {
            case "HIGH" -> 0;
            case "MEDIUM" -> 1;
            default -> 2;
        };
    }

    /** Serving order: priority first, then earliest submission, then lowest queue number. */
    static final Comparator<ReliefRequest> SERVING_ORDER = Comparator
            .comparingInt((ReliefRequest r) -> priorityRank(r.getPriorityLevel()))
            .thenComparing(ReliefRequest::getSubmittedAt, Comparator.nullsLast(Comparator.<OffsetDateTime>naturalOrder()))
            .thenComparing(ReliefRequest::getQueueNumber, Comparator.nullsLast(Comparator.<Integer>naturalOrder()));

    @GetMapping("/queue")
    public List<QueueEntryView> getQueue() {
        // Priority queue (binary heap): each poll() returns the next household to serve.
        PriorityQueue<ReliefRequest> waiting = new PriorityQueue<>(SERVING_ORDER);
        for (ReliefRequest request : reliefRequestRepository.findAll()) {
            if (!"CLAIMED".equalsIgnoreCase(request.getClaimStatus())) {
                waiting.add(request);
            }
        }

        List<QueueEntryView> ordered = new ArrayList<>(waiting.size());
        while (!waiting.isEmpty()) {
            ReliefRequest next = waiting.poll();
            ordered.add(new QueueEntryView(
                    next.getReferenceNumber(),
                    next.getPriorityLevel(),
                    next.getQueueNumber(),
                    next.getScheduleDate(),
                    next.getScheduleTime(),
                    next.getSite()));
        }
        return ordered;
    }
}
