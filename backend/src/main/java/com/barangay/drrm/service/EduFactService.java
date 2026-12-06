package com.barangay.drrm.service;

import com.barangay.drrm.model.EducationalFact;
import com.barangay.drrm.repository.EduFactRepo;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class EduFactService {

    private final EduFactRepo repository;

    public EduFactService(EduFactRepo repository) {
        this.repository = repository;
    }

    // Retrieve all active educational facts
    public List<EducationalFact> getAllFacts() {
        return repository.findByIsActiveTrueOrderByDisplayOrderAsc();
    }

    // Retrieve facts related to a specific disaster type
    public List<EducationalFact> getFactsByDisasterType(
            String disasterType) {

        if (disasterType == null || disasterType.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Disaster type is required."
            );
        }

        return repository
            .findByDisasterTypeIgnoreCaseAndIsActiveTrueOrderByDisplayOrderAsc(
                disasterType.trim()
            );
    }

    // Retrieve one educational fact using its ID
    public EducationalFact getFactById(Long id) {

        return repository.findByIdAndIsActiveTrue(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Educational fact not found."
            ));
    }
}