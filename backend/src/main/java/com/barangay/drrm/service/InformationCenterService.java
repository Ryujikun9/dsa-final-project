package com.barangay.drrm.service;

import com.barangay.drrm.model.InformationCenter;
import com.barangay.drrm.repository.InformationCenterRepo;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class InformationCenterService {

    private final InformationCenterRepo repository;

    public InformationCenterService(
            InformationCenterRepo repository) {
        this.repository = repository;
    }

    // Retrieve all active preparedness guides
    public List<InformationCenter> getAllGuides() {
        return repository.findByIsActiveTrueOrderByDisplayOrderAsc();
    }

    // Search guides by disaster type, phase, or keyword
    public List<InformationCenter> searchGuides(
            String disasterType,
            String phase,
            String keyword) {

        List<InformationCenter> guides = getAllGuides();
        List<InformationCenter> results = new ArrayList<>();

        for (InformationCenter guide : guides) {

            boolean matchesDisaster =
                    disasterType == null ||
                    guide.getDisasterType().equalsIgnoreCase(disasterType);

            boolean matchesPhase =
                    phase == null ||
                    guide.getPhase().equalsIgnoreCase(phase);

            boolean matchesKeyword = true;

            if (keyword != null && !keyword.isBlank()) {
                String search = keyword.toLowerCase(Locale.ROOT);

                matchesKeyword =
                        guide.getTitle().toLowerCase(Locale.ROOT)
                                .contains(search)
                        ||
                        guide.getContent().toLowerCase(Locale.ROOT)
                                .contains(search);
            }

            if (matchesDisaster && matchesPhase && matchesKeyword) {
                results.add(guide);
            }
        }

        return results;
    }
}