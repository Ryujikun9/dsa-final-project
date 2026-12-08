package com.barangay.drrm.repository;

import com.barangay.drrm.model.ReliefDistribution;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReliefDistributionRepository
        extends JpaRepository<ReliefDistribution, Long> {

}
