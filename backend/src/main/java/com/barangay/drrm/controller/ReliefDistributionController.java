package com.barangay.drrm.controller;

import com.barangay.drrm.model.ReliefDistribution;
import com.barangay.drrm.service.ReliefDistributionService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/relief-distributions")
@CrossOrigin(origins = "*")
public class ReliefDistributionController {

    private final ReliefDistributionService service;

    public ReliefDistributionController(
            ReliefDistributionService service) {
        this.service = service;
    }

    // GET ALL DISTRIBUTIONS
    @GetMapping
    public ResponseEntity<List<ReliefDistribution>>
            getAllDistributions() {

        return ResponseEntity.ok(
                service.getAllDistributions()
        );
    }

    // GET DISTRIBUTION BY ID
    @GetMapping("/{id}")
    public ResponseEntity<ReliefDistribution>
            getDistributionById(@PathVariable Long id) {

        return service.getDistributionById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // CREATE DISTRIBUTION
    @PostMapping
    public ResponseEntity<ReliefDistribution>
            createDistribution(
                    @RequestBody ReliefDistribution distribution) {

        ReliefDistribution saved =
                service.createDistribution(distribution);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(saved);
    }
}