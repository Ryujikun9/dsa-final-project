package com.barangay.drrm.service;

import com.barangay.drrm.model.ReliefDistribution;
import com.barangay.drrm.repository.ReliefDistributionRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ReliefDistributionService {

    private final ReliefDistributionRepository repository;

    public ReliefDistributionService(
            ReliefDistributionRepository repository) {
        this.repository = repository;
    }

    public List<ReliefDistribution> getAllDistributions() {
        return repository.findAll();
    }

    public Optional<ReliefDistribution> getDistributionById(Long id) {
        return repository.findById(id);
    }

    public ReliefDistribution createDistribution(
            ReliefDistribution distribution) {
        return repository.save(distribution);
    }
}
