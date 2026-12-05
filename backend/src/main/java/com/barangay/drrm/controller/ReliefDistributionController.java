
package com.barangay.drrm.controller;

import com.barangay.drrm.model.ReliefDistribution;
import com.barangay.drrm.service.ReliefDistributionService;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/relief-distributions")
@CrossOrigin(origins = "*")
public class ReliefDistributionController {

    private final ReliefDistributionService service;

    public ReliefDistributionController(
            ReliefDistributionService service) {
        this.service = service;
    }

    @GetMapping
    public List<ReliefDistribution> getAllDistributions() {
        return service.getAllDistributions();
    }

    @GetMapping("/{id}")
    public Optional<ReliefDistribution> getDistributionById(
            @PathVariable Long id) {
        return service.getDistributionById(id);
    }

    @PostMapping
    public ReliefDistribution createDistribution(
            @RequestBody ReliefDistribution distribution) {
        return service.createDistribution(distribution);
    }
}
