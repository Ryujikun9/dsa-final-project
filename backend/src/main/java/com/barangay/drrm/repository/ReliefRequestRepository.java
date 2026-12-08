
package com.barangay.drrm.repository;

import com.barangay.drrm.model.ReliefRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import java.util.Optional;


@Repository
public interface ReliefRequestRepository
        extends JpaRepository<ReliefRequest, Long> {

    // inside the interface:
    @EntityGraph(attributePaths = "distribution")
    Optional<ReliefRequest> findByReferenceNumber(String referenceNumber);

    boolean existsByReferenceNumber(String referenceNumber);

    @Query("""
        SELECT r FROM ReliefRequest r
        ORDER BY
        CASE r.priorityLevel
            WHEN 'HIGH' THEN 1
            WHEN 'MEDIUM' THEN 2
            WHEN 'LOW' THEN 3
            ELSE 4
        END,
        r.submittedAt ASC
    """)
    List<ReliefRequest> findAllOrderByPriorityAndSubmission();
}
