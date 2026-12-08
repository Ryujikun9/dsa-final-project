
package com.barangay.drrm.repository;

import com.barangay.drrm.model.ReliefRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


@Repository
public interface ReliefRequestRepository
        extends JpaRepository<ReliefRequest, Long> {

    boolean existsByReferenceNumber(String referenceNumber);
}
