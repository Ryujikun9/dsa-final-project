package com.barangay.drrm.controller;

import com.barangay.drrm.model.DonationItem;
import com.barangay.drrm.model.Sponsor;
import com.barangay.drrm.repository.SponsorLogoRepository;
import com.barangay.drrm.repository.SponsorRepository;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * Public sponsor data for the Sponsors carousel, Donated Relief Items and View All Goods.
 * GET /api/sponsors            every sponsor with its items and total units
 * GET /api/sponsors/{id}/logo  the sponsor's uploaded logo (404 if none)
 * Editing is on the admin side: AdminSponsorController.
 */
@RestController
@RequestMapping("/api/sponsors")
public class SponsorController {

    private final SponsorRepository sponsorRepository;
    private final SponsorLogoRepository logoRepository;

    public SponsorController(SponsorRepository sponsorRepository, SponsorLogoRepository logoRepository) {
        this.sponsorRepository = sponsorRepository;
        this.logoRepository = logoRepository;
    }

    // What the frontend receives (matches frontend/src/services/sponsors.ts)
    public record ItemView(Long id, String name, String category, int quantity, String unit, Long inventoryItemId) {
    }

    /** logoUrl: path under /api of the uploaded logo, or null to use the built-in logo for known codes. */
    public record SponsorView(Long id, String code, String name, String description, String logoUrl,
                              int totalUnits, List<ItemView> items) {
    }

    @GetMapping
    public List<SponsorView> getSponsors() {
        return sponsorRepository.findAll().stream()
                .sorted((a, b) -> Long.compare(a.getId(), b.getId()))
                .map(SponsorController::toView)
                .toList();
    }

    @GetMapping("/{id}/logo")
    public ResponseEntity<byte[]> logo(@PathVariable Long id) {
        return logoRepository.findById(id)
                .map(logo -> ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(logo.getContentType()))
                        // The URL changes with every upload (?v=...), so it can be cached for a long time.
                        .cacheControl(CacheControl.maxAge(Duration.ofDays(30)).cachePublic())
                        .header("X-Content-Type-Options", "nosniff")
                        .body(logo.getData()))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    /** Body of POST and PUT (admin Manage Relief Sponsors & Donations). */
    public record SponsorInput(String name, String description, List<ItemView> items) {}

    private static final Set<String> CATEGORIES = Set.of("FOOD", "WATER", "MEDICAL", "SHELTER", "HYGIENE");

    // POST /api/sponsors -> add a sponsor; its code is made from the name ("SM Foundation" -> "smfoundation")
    @PostMapping
    @Transactional
    public ResponseEntity<?> create(@RequestBody SponsorInput body) {
        Map<String, String> errors = validate(body);
        if (!errors.isEmpty()) return badRequest(errors);
        String base = body.name().trim().toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]", "");
        if (base.isEmpty()) base = "sponsor";
        String code = base;
        for (int n = 2; findByCode(code).isPresent(); n++) code = base + n;
        Sponsor sponsor = new Sponsor(code, body.name().trim(), trimOrNull(body.description()));
        replaceItems(sponsor, body.items());
        return ResponseEntity.ok(toView(sponsorRepository.save(sponsor)));
    }

    // PUT /api/sponsors/{code} -> replace a sponsor's name, tagline and items
    @PutMapping("/{code}")
    @Transactional
    public ResponseEntity<?> update(@PathVariable String code, @RequestBody SponsorInput body) {
        Optional<Sponsor> found = findByCode(code);
        if (found.isEmpty()) return ResponseEntity.notFound().build();
        Map<String, String> errors = validate(body);
        if (!errors.isEmpty()) return badRequest(errors);
        Sponsor sponsor = found.get();
        sponsor.setName(body.name().trim());
        sponsor.setDescription(trimOrNull(body.description()));
        replaceItems(sponsor, body.items());
        return ResponseEntity.ok(toView(sponsorRepository.save(sponsor)));
    }

    // DELETE /api/sponsors/{code} -> remove a sponsor and its items
    @DeleteMapping("/{code}")
    @Transactional
    public ResponseEntity<Void> delete(@PathVariable String code) {
        Optional<Sponsor> found = findByCode(code);
        if (found.isEmpty()) return ResponseEntity.notFound().build();
        sponsorRepository.delete(found.get());
        return ResponseEntity.noContent().build();
    }

    private Optional<Sponsor> findByCode(String code) {
        return sponsorRepository.findAll().stream().filter(s -> s.getCode().equalsIgnoreCase(code)).findFirst();
    }

    private static Map<String, String> validate(SponsorInput body) {
        Map<String, String> errors = new LinkedHashMap<>();
        String name = body == null || body.name() == null ? "" : body.name().trim();
        if (name.isEmpty()) errors.put("name", "Sponsor / agency name is required.");
        else if (name.length() > 120) errors.put("name", "Name must be 120 characters or fewer.");
        if (body != null && body.description() != null && body.description().trim().length() > 200)
            errors.put("description", "Tagline must be 200 characters or fewer.");
        List<ItemView> items = body == null || body.items() == null ? List.of() : body.items();
        for (int i = 0; i < items.size(); i++) {
            ItemView item = items.get(i);
            if (item == null || item.name() == null || item.name().isBlank()) errors.put("items." + i + ".name", "Item name is required.");
            if (item != null && (item.quantity() < 0 || item.quantity() > 1_000_000))
                errors.put("items." + i + ".quantity", "Quantity must be from 0 to 1,000,000.");
        }
        return errors;
    }

    private static ResponseEntity<Map<String, Object>> badRequest(Map<String, String> errors) {
        return ResponseEntity.badRequest().body(Map.of("message", "Please check the highlighted fields.", "errors", errors));
    }

    private static String trimOrNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private static void replaceItems(Sponsor sponsor, List<ItemView> items) {
        sponsor.getItems().clear();
        if (items == null) return;
        for (ItemView item : items) {
            String category = item.category() == null ? "FOOD" : item.category().trim().toUpperCase(Locale.ROOT);
            sponsor.addItem(new DonationItem(item.name().trim(), CATEGORIES.contains(category) ? category : "FOOD",
                    item.quantity(), item.unit() == null ? "" : item.unit().trim()));
        }
    }

    public static SponsorView toView(Sponsor s) {
        List<ItemView> items = s.getItems().stream()
                .map(SponsorController::toView)
                .toList();
        int total = items.stream().mapToInt(ItemView::quantity).sum();
        String logoUrl = s.getLogoVersion() == null ? null : "/sponsors/" + s.getId() + "/logo?v=" + s.getLogoVersion();
        return new SponsorView(s.getId(), s.getCode(), s.getName(), s.getDescription(), logoUrl, total, items);
    }

    private static ItemView toView(DonationItem i) {
        return new ItemView(i.getId(), i.getName(), i.getCategory(),
                i.getQuantity() == null ? 0 : i.getQuantity(), i.getUnit(), i.getInventoryItemId());
    }
}
