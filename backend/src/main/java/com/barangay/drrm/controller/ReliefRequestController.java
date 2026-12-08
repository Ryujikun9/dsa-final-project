
package com.barangay.drrm.controller;

import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.dto.ReliefRequestQueueDTO;
import com.barangay.drrm.service.ReliefRequestService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/relief-requests")
public class ReliefRequestController {

    private final ReliefRequestService reliefRequestService;

    public ReliefRequestController(
            ReliefRequestService reliefRequestService) {
        this.reliefRequestService = reliefRequestService;
    }

    // Get all requests
    @GetMapping
    public List<ReliefRequest> getAllRequests() {
        return reliefRequestService.getAllRequests();
    }

    // Get request by ID
    @GetMapping("/{id}")
    public ReliefRequest getRequestById(
            @PathVariable Long id) {
        return reliefRequestService.getRequestById(id);
    }

    // Submit a relief request
    @PostMapping
    public ReliefRequest createRequest(
            @RequestBody ReliefRequest request) {
        return reliefRequestService.saveRequest(request);
    }

    // Get prioritized queue with dynamic queue positions
    @GetMapping("/queue")
    public List<ReliefRequestQueueDTO> getQueue() {
        return reliefRequestService.getQueue();
    }
}
