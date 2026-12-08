package com.barangay.drrm.service;

import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.repository.ReliefRequestRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

/**
 * Stops the same household registering twice. A new request is compared with every request that is
 * in the current batch or still waiting in the queue from an earlier batch, and is refused when:
 *   - the full name AND age match (name compared ignoring capitals, spaces and punctuation), or
 *   - the contact number matches, or
 *   - any uploaded ID file is byte-for-byte the same as one already used (SHA-256 fingerprint).
 * Messages never reveal the other household's reference number or details.
 */
@Service
public class DuplicateRegistrationService {

    private final ReliefRequestRepository requestRepository;
    private final IdUploadStorage storage;

    public DuplicateRegistrationService(ReliefRequestRepository requestRepository, IdUploadStorage storage) {
        this.requestRepository = requestRepository;
        this.storage = storage;
    }

    /** "Juan  dela Cruz." -> "juan dela cruz" */
    static String nameKey(String name) {
        if (name == null) return "";
        return name.toLowerCase(Locale.ROOT).replaceAll("[^\\p{L} ]", " ").replaceAll("\\s+", " ").trim();
    }

    /** "+63 917-123-4567" / "0917 123 4567" -> "09171234567"; "" when none. */
    static String contactKey(String contact) {
        if (contact == null) return "";
        String digits = contact.replaceAll("\\D", "");
        if (digits.startsWith("63") && digits.length() == 12) digits = "0" + digits.substring(2);
        return digits;
    }

    /**
     * Field errors for a new registration (empty map = not a duplicate).
     * uploadHashes: form field name (validId, pwdId, ...) -> fingerprint of the file uploaded there.
     */
    public Map<String, String> check(String fullName, Integer age, String contactNumber,
                                     Map<String, String> uploadHashes, int currentBatch) {
        String name = nameKey(fullName);
        String contact = contactKey(contactNumber);

        Set<String> usedHashes = new HashSet<>();
        boolean sameNameAndAge = false;
        boolean sameContact = false;
        List<ReliefRequest> backfilled = new ArrayList<>();

        for (ReliefRequest other : requestRepository.findAll()) {
            boolean inScope = !other.isArchived()
                    && (other.batchOrFirst() == currentBatch || QueueOrderService.isWaiting(other));
            if (!inScope) continue;

            if (!name.isEmpty() && name.equals(nameKey(other.getRepresentativeName()))
                    && age != null && Objects.equals(age, other.getAge())) {
                sameNameAndAge = true;
            }
            if (!contact.isEmpty() && contact.equals(contactKey(other.getContactNumber()))) {
                sameContact = true;
            }
            if (backfillHashes(other)) {
                backfilled.add(other);
            }
            for (String hash : other.fileHashes()) {
                if (hash != null) usedHashes.add(hash);
            }
        }
        // Requests made before fingerprints existed get theirs saved now, so the next check is quicker.
        if (!backfilled.isEmpty()) {
            requestRepository.saveAll(backfilled);
        }

        Map<String, String> errors = new LinkedHashMap<>();
        if (sameNameAndAge) {
            errors.put("fullName", "Someone with this name and age is already registered. Only one request per household is allowed.");
        }
        if (sameContact) {
            errors.put("contactNumber", "This contact number is already used by another registration.");
        }
        uploadHashes.forEach((field, hash) -> {
            if (hash != null && usedHashes.contains(hash)) {
                errors.put(field, "This ID file was already used in another registration.");
            }
        });
        return errors;
    }

    /** Fills in missing fingerprints from the stored files. Returns true if anything changed. */
    private boolean backfillHashes(ReliefRequest request) {
        boolean changed = false;
        List<String> files = request.storedFiles();
        List<String> hashes = request.fileHashes();
        for (int i = 0; i < files.size(); i++) {
            if (hashes.get(i) != null || files.get(i) == null) continue;
            String hash = storage.sha256(files.get(i));
            if (hash == null) continue;
            switch (i) {
                case 0 -> request.setValidIdHash(hash);
                case 1 -> request.setPwdIdHash(hash);
                case 2 -> request.setSeniorCitizenIdHash(hash);
                case 3 -> request.setSingleParentIdHash(hash);
                default -> request.setPregnancyRecordHash(hash);
            }
            changed = true;
        }
        return changed;
    }
}
