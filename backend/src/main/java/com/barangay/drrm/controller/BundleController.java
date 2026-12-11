package com.barangay.drrm.controller;

import com.barangay.drrm.dto.BundleCreateRequest;
import com.barangay.drrm.model.Bundle;
import com.barangay.drrm.service.BundleService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/inventory/bundles")

public class BundleController {

    private final BundleService bundleService;

    public BundleController(BundleService bundleService) {
        this.bundleService = bundleService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Bundle> createBundle(@RequestBody BundleCreateRequest request) {
        Bundle bundle = bundleService.createBundle(request);
        return new ResponseEntity<>(bundle, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllBundles() {
        return ResponseEntity.ok(bundleService.getAllBundlesWithCalculations());
    }

    @PostMapping("/{id}/assemble")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> assembleKits(
            @PathVariable Long id,
            @RequestParam(defaultValue = "1") int count) {
        return ResponseEntity.ok(bundleService.assembleKits(id, count));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Bundle> updateBundle(
            @PathVariable Long id,
            @RequestBody BundleCreateRequest request) {
        return ResponseEntity.ok(bundleService.updateBundle(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteBundle(@PathVariable Long id) {
        bundleService.deleteBundle(id);
        return ResponseEntity.noContent().build();
    }
}
