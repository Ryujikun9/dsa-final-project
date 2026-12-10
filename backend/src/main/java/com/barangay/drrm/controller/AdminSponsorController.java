package com.barangay.drrm.controller;

import com.barangay.drrm.model.DonationItem;
import com.barangay.drrm.model.Sponsor;
import com.barangay.drrm.model.SponsorLogo;
import com.barangay.drrm.repository.SponsorLogoRepository;
import com.barangay.drrm.repository.SponsorRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.interceptor.TransactionAspectSupport;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Manage Sponsors (admin). Every change shows up wherever sponsors appear: the Sponsors carousel,
 * Donated Relief Items, View All Goods, desktop and mobile.
 *
 * POST   /api/admin/sponsors              create  { name, description }
 * PUT    /api/admin/sponsors/{id}         rename  { name, description }
 * DELETE /api/admin/sponsors/{id}         remove the sponsor, its items and its logo
 * PUT    /api/admin/sponsors/{id}/items   replace the item list [ { name, category, quantity, unit } ]
 * POST   /api/admin/sponsors/{id}/logo    upload a logo (multipart "file": PNG, JPG or WebP, up to 1 MB)
 * DELETE /api/admin/sponsors/{id}/logo    remove the uploaded logo
 *
 * Errors: 400 { message, errors: { field: message } }, 404 if the sponsor doesn't exist.
 * WARNING: like the other /api/admin endpoints, protect this with a login before going online.
 */
@RestController
@RequestMapping("/api/admin/sponsors")
public class AdminSponsorController {

    private static final Logger log = LoggerFactory.getLogger(AdminSponsorController.class);

    public static final Set<String> CATEGORIES = Set.of("FOOD", "WATER", "MEDICAL", "SHELTER", "HYGIENE");
    private static final long MAX_LOGO_BYTES = 1024 * 1024;
    private static final int MAX_ITEMS = 30;

    private final SponsorRepository sponsorRepository;
    private final SponsorLogoRepository logoRepository;

    public AdminSponsorController(SponsorRepository sponsorRepository, SponsorLogoRepository logoRepository) {
        this.sponsorRepository = sponsorRepository;
        this.logoRepository = logoRepository;
    }

    public record SponsorInput(String name, String description) {
    }

    public record ItemInput(String name, String category, Integer quantity, String unit) {
    }

    /* ------------------------------------------------------------------ sponsor */

    @PostMapping
    @Transactional
    public ResponseEntity<?> create(@RequestBody SponsorInput body) {
        Map<String, String> errors = checkSponsor(body);
        if (!errors.isEmpty()) return badRequest(errors);
        String name = clean(body.name());
        Sponsor sponsor = new Sponsor(uniqueCode(name), name, cleanOrNull(body.description()));
        return ResponseEntity.status(HttpStatus.CREATED).body(SponsorController.toView(sponsorRepository.save(sponsor)));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody SponsorInput body) {
        Sponsor sponsor = sponsorRepository.findById(id).orElse(null);
        if (sponsor == null) return ResponseEntity.notFound().build();
        Map<String, String> errors = checkSponsor(body);
        if (!errors.isEmpty()) return badRequest(errors);
        sponsor.setName(clean(body.name()));
        sponsor.setDescription(cleanOrNull(body.description()));
        return ResponseEntity.ok(SponsorController.toView(sponsorRepository.save(sponsor)));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<?> delete(@PathVariable Long id) {
        if (!sponsorRepository.existsById(id)) return ResponseEntity.notFound().build();
        try {
            logoRepository.deleteById(id);
            sponsorRepository.deleteById(id); // its items go with it (orphanRemoval)
            sponsorRepository.flush();
        } catch (DataIntegrityViolationException e) {
            log.warn("Deleting sponsor {} failed", id, e);
            TransactionAspectSupport.currentTransactionStatus().setRollbackOnly();
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                    "message", "This sponsor's items are still used somewhere else (for example in inventory), "
                            + "so the sponsor can't be removed yet.",
                    "errors", Map.of()));
        }
        return ResponseEntity.noContent().build();
    }

    /* ------------------------------------------------------------------ items */

    @PutMapping("/{id}/items")
    @Transactional
    public ResponseEntity<?> replaceItems(@PathVariable Long id, @RequestBody List<ItemInput> body) {
        Sponsor sponsor = sponsorRepository.findById(id).orElse(null);
        if (sponsor == null) return ResponseEntity.notFound().build();

        Map<String, String> errors = new LinkedHashMap<>();
        List<ItemInput> items = body == null ? List.of() : body;
        if (items.size() > MAX_ITEMS) errors.put("items", "A sponsor can have at most " + MAX_ITEMS + " items.");
        for (int i = 0; i < items.size(); i++) {
            ItemInput item = items.get(i);
            String name = clean(item.name());
            if (name.isEmpty()) errors.put("items." + i + ".name", "Item name is required.");
            else if (name.length() > 80) errors.put("items." + i + ".name", "Item name must be 80 characters or fewer.");
            String category = item.category() == null ? "" : item.category().trim().toUpperCase(Locale.ROOT);
            if (!CATEGORIES.contains(category)) errors.put("items." + i + ".category", "Choose a category.");
            if (item.quantity() == null) errors.put("items." + i + ".quantity", "Quantity is required.");
            else if (item.quantity() < 0 || item.quantity() > 1_000_000) errors.put("items." + i + ".quantity", "Quantity must be 0 to 1,000,000.");
            String unit = clean(item.unit());
            if (unit.isEmpty()) errors.put("items." + i + ".unit", "Unit is required.");
            else if (unit.length() > 20) errors.put("items." + i + ".unit", "Unit must be 20 characters or fewer.");
        }
        if (!errors.isEmpty()) return badRequest(errors);

        // Update the rows in place instead of deleting and re-inserting them. Hibernate inserts new rows
        // BEFORE it deletes old ones, so "delete all + insert all" breaks if the database has a unique
        // rule on item names or another table points at these rows. Here a kept item keeps its row (and id),
        // and only items the admin really removed are deleted.
        List<DonationItem> existing = new ArrayList<>(sponsor.getItems());
        List<DonationItem> unused = new ArrayList<>(existing);
        DonationItem[] target = new DonationItem[items.size()];

        // 1) same name (ignoring case) -> same row
        for (int i = 0; i < items.size(); i++) {
            String name = clean(items.get(i).name());
            for (DonationItem row : unused) {
                if (row.getName() != null && row.getName().trim().equalsIgnoreCase(name)) {
                    target[i] = row;
                    unused.remove(row);
                    break;
                }
            }
        }
        // 2) renamed items reuse the remaining rows in order; anything left over is new
        for (int i = 0; i < items.size(); i++) {
            if (target[i] == null && !unused.isEmpty()) target[i] = unused.remove(0);
        }
        // 3) rows nobody uses any more are the removed items
        for (DonationItem row : unused) sponsor.getItems().remove(row); // orphanRemoval deletes it

        for (int i = 0; i < items.size(); i++) {
            ItemInput item = items.get(i);
            DonationItem row = target[i];
            if (row == null) {
                row = new DonationItem();
                sponsor.addItem(row);
            }
            row.setName(clean(item.name()));
            row.setCategory(item.category().trim().toUpperCase(Locale.ROOT));
            row.setQuantity(item.quantity());
            row.setUnit(clean(item.unit()).toLowerCase(Locale.ROOT));
        }

        try {
            Sponsor saved = sponsorRepository.saveAndFlush(sponsor);
            return ResponseEntity.ok(SponsorController.toView(saved));
        } catch (DataIntegrityViolationException e) {
            log.warn("Saving sponsor items failed", e);
            TransactionAspectSupport.currentTransactionStatus().setRollbackOnly();
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                    "message", "The database refused this change. Either an item you removed is still used somewhere "
                            + "else (for example in inventory), so set its quantity to 0 instead of removing it, or "
                            + "another item already has this name.",
                    "errors", Map.of()));
        }
    }

    /* ------------------------------------------------------------------ logo */

    @PostMapping("/{id}/logo")
    @Transactional
    public ResponseEntity<?> uploadLogo(@PathVariable Long id, @RequestParam(required = false) MultipartFile file) throws IOException {
        Sponsor sponsor = sponsorRepository.findById(id).orElse(null);
        if (sponsor == null) return ResponseEntity.notFound().build();
        if (file == null || file.isEmpty()) return badRequest(Map.of("logo", "Choose a picture to upload."));
        if (file.getSize() > MAX_LOGO_BYTES) return badRequest(Map.of("logo", "The logo is too large. The limit is 1 MB."));

        byte[] data = file.getBytes();
        String type = imageType(data);
        if (type == null) return badRequest(Map.of("logo", "Use a PNG, JPG or WebP picture."));

        SponsorLogo logo = logoRepository.findById(id).orElseGet(() -> new SponsorLogo(id, type, data));
        logo.setContentType(type);
        logo.setData(data);
        logoRepository.save(logo);
        sponsor.setLogoVersion(System.currentTimeMillis());
        return ResponseEntity.ok(SponsorController.toView(sponsorRepository.save(sponsor)));
    }

    @DeleteMapping("/{id}/logo")
    @Transactional
    public ResponseEntity<?> removeLogo(@PathVariable Long id) {
        Sponsor sponsor = sponsorRepository.findById(id).orElse(null);
        if (sponsor == null) return ResponseEntity.notFound().build();
        logoRepository.deleteById(id);
        sponsor.setLogoVersion(null);
        return ResponseEntity.ok(SponsorController.toView(sponsorRepository.save(sponsor)));
    }

    /* ------------------------------------------------------------------ helpers */

    private static Map<String, String> checkSponsor(SponsorInput body) {
        Map<String, String> errors = new LinkedHashMap<>();
        String name = clean(body == null ? null : body.name());
        if (name.isEmpty()) errors.put("name", "Sponsor name is required.");
        else if (name.length() > 80) errors.put("name", "Name must be 80 characters or fewer.");
        String description = clean(body == null ? null : body.description());
        if (description.length() > 120) errors.put("description", "Description must be 120 characters or fewer.");
        return errors;
    }

    /** "Philippine Red Cross" -> "philippineredcross"; adds -2, -3... if that code is taken. */
    private String uniqueCode(String name) {
        String base = name.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]", "");
        if (base.isEmpty()) base = "sponsor";
        Set<String> taken = new java.util.HashSet<>();
        sponsorRepository.findAll().forEach(s -> taken.add(s.getCode()));
        String code = base;
        for (int n = 2; taken.contains(code); n++) code = base + "-" + n;
        return code;
    }

    /** PNG, JPEG or WebP from the file's first bytes; null for anything else (SVG is refused on purpose). */
    private static String imageType(byte[] d) {
        if (d.length >= 8 && (d[0] & 0xFF) == 0x89 && d[1] == 'P' && d[2] == 'N' && d[3] == 'G') return "image/png";
        if (d.length >= 3 && (d[0] & 0xFF) == 0xFF && (d[1] & 0xFF) == 0xD8 && (d[2] & 0xFF) == 0xFF) return "image/jpeg";
        if (d.length >= 12 && d[0] == 'R' && d[1] == 'I' && d[2] == 'F' && d[3] == 'F'
                && d[8] == 'W' && d[9] == 'E' && d[10] == 'B' && d[11] == 'P') return "image/webp";
        return null;
    }

    private static String clean(String value) {
        return value == null ? "" : value.trim().replaceAll("\\s+", " ");
    }

    private static String cleanOrNull(String value) {
        String text = clean(value);
        return text.isEmpty() ? null : text;
    }

    private static ResponseEntity<Map<String, Object>> badRequest(Map<String, String> errors) {
        return ResponseEntity.badRequest().body(Map.of("message", "Please fix the highlighted fields.", "errors", errors));
    }
}
