
package com.barangay.drrm.controller;

import com.barangay.drrm.model.Sponsor;
import com.barangay.drrm.service.SponsorService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/sponsors")
@CrossOrigin(origins = "http://localhost:5173")
public class SponsorController {

    private final SponsorService sponsorService;

    public SponsorController(SponsorService sponsorService) {
        this.sponsorService = sponsorService;
    }

    // GET: Retrieve all sponsors and their donated items
    @GetMapping
    public List<Sponsor> getAllSponsors() {
        return sponsorService.getAllSponsors();
    }

    // GET: Retrieve a sponsor by ID
    @GetMapping("/{id}")
    public Optional<Sponsor> getSponsorById(@PathVariable Long id) {
        return sponsorService.getSponsorById(id);
    }

    // POST: Add a new sponsor with donated items
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Sponsor createSponsor(@RequestBody Sponsor sponsor) {
        return sponsorService.createSponsor(sponsor);
    }
}
