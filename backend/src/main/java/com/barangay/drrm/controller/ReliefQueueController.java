package com.barangay.drrm.controller;

import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.service.QueueOrderService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Public queue shown on the Relief Goods Distribution page.
 * GET /api/relief-requests/queue
 *
 * Unclaimed requests in serving order (see QueueOrderService). queueNumber is each
 * household's current place in line, so it shifts when a higher-priority request arrives.
 * Only public fields are returned: no names, contact numbers or ID files.
 */
@RestController
@RequestMapping("/api/relief-requests")
public class ReliefQueueController {

    private final QueueOrderService queueOrder;

    public ReliefQueueController(QueueOrderService queueOrder) {
        this.queueOrder = queueOrder;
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

    @GetMapping("/public-queue")
    public List<QueueEntryView> getQueue() {
        List<ReliefRequest> ordered = queueOrder.servingOrder();
        List<QueueEntryView> rows = new ArrayList<>(ordered.size());
        for (int i = 0; i < ordered.size(); i++) {
            ReliefRequest request = ordered.get(i);
            rows.add(new QueueEntryView(
                    request.getReferenceNumber(),
                    request.getPriorityLevel(),
                    i + 1, // current place in line
                    request.getScheduleDate(),
                    request.getScheduleTime(),
                    request.getSite()));
        }
        return rows;
    }
}
