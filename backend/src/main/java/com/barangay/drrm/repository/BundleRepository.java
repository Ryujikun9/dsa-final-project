package com.barangay.drrm.repository;

import com.barangay.drrm.model.Bundle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


@Repository
public interface BundleRepository extends JpaRepository<Bundle, Long> {
    boolean existsByBundleCode(String bundleCode);

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);
}
