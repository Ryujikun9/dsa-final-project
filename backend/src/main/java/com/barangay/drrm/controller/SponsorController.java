package com.barangay.drrm.controller;

import com.barangay.drrm.model.DonationItem;
import com.barangay.drrm.model.Sponsor;
import com.barangay.drrm.repository.SponsorRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/sponsors")
public class SponsorController {

    private final SponsorRepository sponsorRepository;

    public SponsorController(SponsorRepository sponsorRepository) {
        this.sponsorRepository = sponsorRepository;
    }

    // What the frontend receives (plain records, so there's no Sponsor <-> Item JSON loop)
    // Matches frontend/src/services/sponsors.ts
    public record ItemView(String name, String category, int quantity, String unit) {}

    public record SponsorView(String code, String name, String description,
                              int totalUnits, List<ItemView> items) {}

    // GET /api/sponsors -> every sponsor with its items and total units
    @GetMapping
    public List<SponsorView> getSponsors() {
        return sponsorRepository.findAll().stream()
                .map(SponsorController::toView)
                .toList();
    }

    private static SponsorView toView(Sponsor s) {
        List<ItemView> items = s.getItems().stream()
                .map(SponsorController::toView)
                .toList();
        int total = items.stream().mapToInt(ItemView::quantity).sum();
        return new SponsorView(s.getCode(), s.getName(), s.getDescription(), total, items);
    }

    private static ItemView toView(DonationItem i) {
        return new ItemView(i.getName(), i.getCategory(),
                i.getQuantity() == null ? 0 : i.getQuantity(), i.getUnit());
    }
}
