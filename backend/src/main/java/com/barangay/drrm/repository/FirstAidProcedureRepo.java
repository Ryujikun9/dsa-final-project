package com.barangay.drrm.repository;

import com.barangay.drrm.model.FirstAidProcedure;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FirstAidProcedureRepo
        extends JpaRepository<FirstAidProcedure, Long> {

    // Active topics in the order the cards should appear
    List<FirstAidProcedure> findByIsActiveTrueOrderByDisplayOrderAsc();
}