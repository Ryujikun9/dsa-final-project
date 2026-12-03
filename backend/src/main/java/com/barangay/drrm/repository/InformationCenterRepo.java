package com.barangay.drrm.repository;

import com.barangay.drrm.model.InformationCenter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InformationCenterRepo
        extends JpaRepository<InformationCenter, Long> {

    // Retrieve active guides in their intended display order
    List<InformationCenter> findByIsActiveTrueOrderByDisplayOrderAsc();

}