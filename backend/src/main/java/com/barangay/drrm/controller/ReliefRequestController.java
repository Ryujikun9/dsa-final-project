
package com.barangay.drrm.controller;

import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.service.ReliefRequestService;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/relief-requests")
@CrossOrigin(origins = "*")
public class ReliefRequestController {

    private final ReliefRequestService reliefRequestService;

    public ReliefRequestController(
            ReliefRequestService reliefRequestService) {
        this.reliefRequestService = reliefRequestService;
    }

    @GetMapping
    public List<ReliefRequest> getAllRequests() {
        return reliefRequestService.getAllRequests();
    }

    @GetMapping("/{id}")
    public ReliefRequest getRequestById(@PathVariable Long id) {
        return reliefRequestService.getRequestById(id);
    }

    @PostMapping
    public ReliefRequest createRequest(
            @RequestBody ReliefRequest request) {
        return reliefRequestService.saveRequest(request);
    }
}
