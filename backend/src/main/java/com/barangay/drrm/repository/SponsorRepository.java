
package com.barangay.drrm.repository;

import com.barangay.drrm.model.Sponsor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SponsorRepository extends JpaRepository<Sponsor, Long> {

    @EntityGraph(attributePaths = "packages")
    @Query("SELECT DISTINCT s FROM Sponsor s")
    List<Sponsor> findAllWithPackages();
}
