package com.barangay.drrm.controller;

import com.barangay.drrm.model.ReliefDistribution;
import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.repository.ReliefDistributionRepository;
import com.barangay.drrm.repository.ReliefRequestRepository;
import com.barangay.drrm.service.IdUploadStorage;
import com.barangay.drrm.service.QueueOrderService;
import com.barangay.drrm.service.ReliefRequestService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;

/**
 * "Request Relief Goods / Queue Number" form.
 * POST /api/relief-requests  (multipart/form-data)
 *
 * Fields: fullName, age, contactNumber (optional), householdSize,
 *         pwd, seniorCitizen, singleParent, pregnantOrLactating ("true"/"false"),
 *         validId (file, required),
 *         pwdId, seniorCitizenId, singleParentId, pregnancyRecord (file, required when its box is ticked)
 *
 * 201 -> { referenceNumber, queueNumber, priorityLevel }
 *        queueNumber is the household's current place in line (priority first, then arrival),
 *        so it can move later if a higher-priority household joins.
 * 400 -> { message, errors: { field: message } }
 * 409 -> { message } when no relief distribution exists yet
 */
@RestController
@RequestMapping("/api/relief-requests")
public class ReliefRequestSubmitController {

    // Letters (including ñ and accents), spaces, period, apostrophe, hyphen. Must start with a letter.
    private static final Pattern NAME = Pattern.compile("^\\p{L}[\\p{L} .'-]*$");
    private static final Pattern WHOLE_NUMBER = Pattern.compile("^\\d{1,3}$");
    // 09XXXXXXXXX or +639XXXXXXXXX after removing spaces and dashes
    private static final Pattern PH_MOBILE = Pattern.compile("^(09|\\+639)\\d{9}$");

    private final ReliefRequestService reliefRequestService;
    private final ReliefRequestRepository reliefRequestRepository;
    private final ReliefDistributionRepository reliefDistributionRepository;
    private final IdUploadStorage storage;
    private final QueueOrderService queueOrder;

    public ReliefRequestSubmitController(ReliefRequestService reliefRequestService,
                                         ReliefRequestRepository reliefRequestRepository,
                                         ReliefDistributionRepository reliefDistributionRepository,
                                         IdUploadStorage storage,
                                         QueueOrderService queueOrder) {
        this.reliefRequestService = reliefRequestService;
        this.reliefRequestRepository = reliefRequestRepository;
        this.reliefDistributionRepository = reliefDistributionRepository;
        this.storage = storage;
        this.queueOrder = queueOrder;
    }

    public record SubmitResult(String referenceNumber, Integer queueNumber, String priorityLevel) {
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> submit(
            @RequestParam(required = false) String fullName,
            @RequestParam(required = false) String age,
            @RequestParam(required = false) String contactNumber,
            @RequestParam(required = false) String householdSize,
            @RequestParam(required = false, defaultValue = "false") boolean pwd,
            @RequestParam(required = false, defaultValue = "false") boolean seniorCitizen,
            @RequestParam(required = false, defaultValue = "false") boolean singleParent,
            @RequestParam(required = false, defaultValue = "false") boolean pregnantOrLactating,
            @RequestParam(required = false) MultipartFile validId,
            @RequestParam(required = false) MultipartFile pwdId,
            @RequestParam(required = false) MultipartFile seniorCitizenId,
            @RequestParam(required = false) MultipartFile singleParentId,
            @RequestParam(required = false) MultipartFile pregnancyRecord) {

        Map<String, String> errors = new LinkedHashMap<>();

        // ---- Full name
        String name = fullName == null ? "" : fullName.trim().replaceAll("\\s+", " ");
        if (name.isEmpty()) {
            errors.put("fullName", "Full name is required.");
        } else if (name.length() < 2 || name.length() > 100) {
            errors.put("fullName", "Full name must be 2 to 100 characters.");
        } else if (!NAME.matcher(name).matches()) {
            errors.put("fullName", "Use letters, spaces, periods, apostrophes or hyphens only.");
        } else if (!name.contains(" ")) {
            errors.put("fullName", "Enter your first and last name.");
        }

        // ---- Age
        Integer ageValue = parseWholeNumber(age);
        if (age == null || age.isBlank()) {
            errors.put("age", "Age is required.");
        } else if (ageValue == null) {
            errors.put("age", "Age must be a whole number.");
        } else if (ageValue < 18) {
            errors.put("age", "The household representative must be at least 18.");
        } else if (ageValue > 120) {
            errors.put("age", "Enter a valid age.");
        }

        // ---- Contact number (optional)
        String contact = contactNumber == null ? "" : contactNumber.replaceAll("[\\s-]", "");
        if (!contact.isEmpty() && !PH_MOBILE.matcher(contact).matches()) {
            errors.put("contactNumber", "Use an 11-digit mobile number, e.g. 0917-123-4567.");
        }
        if (contact.startsWith("+63")) {
            contact = "0" + contact.substring(3);
        }

        // ---- Household size
        Integer sizeValue = parseWholeNumber(householdSize);
        if (householdSize == null || householdSize.isBlank()) {
            errors.put("householdSize", "Household size is required.");
        } else if (sizeValue == null) {
            errors.put("householdSize", "Household size must be a whole number.");
        } else if (sizeValue < 1 || sizeValue > 30) {
            errors.put("householdSize", "Household size must be between 1 and 30.");
        }

        // ---- Files: Valid ID always; each vulnerability ID only when its box is ticked
        checkFile(errors, "validId", validId, true);
        checkFile(errors, "pwdId", pwdId, pwd);
        checkFile(errors, "seniorCitizenId", seniorCitizenId, seniorCitizen);
        checkFile(errors, "singleParentId", singleParentId, singleParent);
        checkFile(errors, "pregnancyRecord", pregnancyRecord, pregnantOrLactating);

        if (!errors.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "Please fix the highlighted fields.",
                    "errors", errors));
        }

        Optional<ReliefDistribution> distribution = pickDistribution();
        if (distribution.isEmpty()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                    "message", "No relief distribution is scheduled yet. Please try again later."));
        }

        // ---- Save files, then the request. If anything fails, remove the files again.
        List<String> stored = new ArrayList<>();
        try {
            ReliefRequest request = new ReliefRequest();
            request.setRepresentativeName(name);
            request.setAge(ageValue);
            request.setContactNumber(contact);
            request.setHouseholdSize(sizeValue);
            request.setPwd(pwd);
            request.setSeniorCitizen(seniorCitizen);
            request.setSingleParent(singleParent);
            request.setPregnantOrLactating(pregnantOrLactating);
            request.setDistribution(distribution.get());
            // Default pickup day = the distribution's date. Time and site stay "To be announced" until an admin sets them.
            request.setScheduleDate(distribution.get().getDistributionDate());
            // Arrival number (1, 2, 3, ...), kept for records. The number shown to people is their
            // current place in line from QueueOrderService, which puts higher priorities first.
            request.setQueueNumber((int) reliefRequestRepository.count() + 1);

            request.setValidIdFile(keep(stored, storage.store(validId)));
            if (pwd) request.setPwdIdFile(keep(stored, storage.store(pwdId)));
            if (seniorCitizen) request.setSeniorCitizenIdFile(keep(stored, storage.store(seniorCitizenId)));
            if (singleParent) request.setSingleParentIdFile(keep(stored, storage.store(singleParentId)));
            if (pregnantOrLactating) request.setPregnancyRecordFile(keep(stored, storage.store(pregnancyRecord)));

            // Sets priorityLevel (LOW / MEDIUM / HIGH from the vulnerabilities) and the reference number.
            ReliefRequest saved = reliefRequestService.saveRequest(request);

            Integer placeInLine = queueOrder.queueNumberOf(saved.getReferenceNumber());
            return ResponseEntity.status(HttpStatus.CREATED).body(new SubmitResult(
                    saved.getReferenceNumber(), placeInLine, saved.getPriorityLevel()));
        } catch (IOException | RuntimeException e) {
            stored.forEach(storage::deleteQuietly);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "message", "Your request could not be saved. Please try again."));
        }
    }

    private void checkFile(Map<String, String> errors, String field, MultipartFile file, boolean required) {
        boolean missing = file == null || file.isEmpty();
        if (missing) {
            if (required) errors.put(field, "Please upload this ID.");
            return;
        }
        if (!required) return; // a file for an unticked box is ignored
        String problem = storage.validate(file);
        if (problem != null) errors.put(field, problem);
    }

    private static String keep(List<String> stored, String name) {
        stored.add(name);
        return name;
    }

    private static Integer parseWholeNumber(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return WHOLE_NUMBER.matcher(trimmed).matches() ? Integer.valueOf(trimmed) : null;
    }

    /** The next distribution from today; if all are in the past, the latest one. */
    private Optional<ReliefDistribution> pickDistribution() {
        List<ReliefDistribution> all = reliefDistributionRepository.findAll();
        LocalDate today = LocalDate.now();
        Comparator<ReliefDistribution> byDate = Comparator.comparing(
                ReliefDistribution::getDistributionDate, Comparator.nullsLast(Comparator.naturalOrder()));
        return all.stream()
                .filter(d -> d.getDistributionDate() != null && !d.getDistributionDate().isBefore(today))
                .min(byDate)
                .or(() -> all.stream().filter(d -> d.getDistributionDate() != null).max(byDate))
                .or(() -> all.stream().findFirst());
    }
}
