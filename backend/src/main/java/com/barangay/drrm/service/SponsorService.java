
package com.barangay.drrm.service;

import com.barangay.drrm.model.Sponsor;
import com.barangay.drrm.model.DonationItem;
import com.barangay.drrm.repository.SponsorRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class SponsorService {

    private final SponsorRepository sponsorRepository;

    public SponsorService(SponsorRepository sponsorRepository) {
        this.sponsorRepository = sponsorRepository;
    }

    // Get all sponsors and their donated items
    @Transactional(readOnly = true)
    public List<Sponsor> getAllSponsors() {
        return sponsorRepository.findAllWithPackages();
    }

    // Get one sponsor by ID
    @Transactional(readOnly = true)
    public Optional<Sponsor> getSponsorById(Long id) {
        return sponsorRepository.findById(id);
    }

    // Create a sponsor with donated items
    @Transactional
    public Sponsor createSponsor(Sponsor sponsor) {

        if (sponsor.getPackages() != null) {
            for (DonationItem item : sponsor.getPackages()) {
                item.setSponsor(sponsor);
            }
        }

        return sponsorRepository.save(sponsor);
    }
}
