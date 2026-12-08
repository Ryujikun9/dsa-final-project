package com.barangay.drrm.controller;

import com.barangay.drrm.model.ReliefDistribution;
import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.repository.ReliefRequestRepository;
import com.barangay.drrm.service.CurrentDistributionService;
import com.barangay.drrm.service.IdUploadStorage;
import com.barangay.drrm.service.QueueOrderService;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

/**
 * Admin Queue page (Relief Goods Distribution).
 *
 * GET  /api/admin/relief-queue/overview                         distribution, serving / next, totals, tab counts
 * GET  /api/admin/relief-queue/requests                         every request with full household details
 * POST /api/admin/relief-queue/requests/{id}/claim              mark a request as CLAIMED
 * GET  /api/admin/relief-queue/requests/{id}/documents/{kind}   one uploaded ID (image or PDF)
 *
 * WARNING: these return names, contact numbers and ID images. The project has no login yet,
 * so protect /api/admin/** (e.g. Spring Security) before putting this online.
 */
@RestController
@RequestMapping("/api/admin/relief-queue")
public class AdminReliefQueueController {

    private final ReliefRequestRepository reliefRequestRepository;
    private final QueueOrderService queueOrder;
    private final CurrentDistributionService currentDistribution;
    private final IdUploadStorage storage;

    public AdminReliefQueueController(ReliefRequestRepository reliefRequestRepository,
                                      QueueOrderService queueOrder,
                                      CurrentDistributionService currentDistribution,
                                      IdUploadStorage storage) {
        this.reliefRequestRepository = reliefRequestRepository;
        this.queueOrder = queueOrder;
        this.currentDistribution = currentDistribution;
        this.storage = storage;
    }

    // ---------------------------------------------------------------- response shapes
    // (match frontend/src/services/adminQueue.ts)

    public record DistributionView(String title, LocalDate date, String location, Integer capacity, String status) {
    }

    public record ServingSlot(Integer queueNumber, String referenceNumber, String priorityLevel) {
    }

    public record Counts(long all, long unclaimed, long claimed) {
    }

    public record PriorityTotals(long high, long mid, long low) {
    }

    public record Overview(DistributionView distribution, ServingSlot serving, ServingSlot next,
                           PriorityTotals priorityTotals, Counts counts) {
    }

    /** kind: validId, pwdId, seniorCitizenId, singleParentId, pregnancyRecord */
    public record DocumentView(String kind, String label, String fileName, long sizeBytes, String url) {
    }

    public record RequestRow(
            Long id,
            String referenceNumber,
            String representativeName,
            String priorityLevel,
            Integer queueNumber,          // current place in line; null once claimed
            OffsetDateTime submittedAt,
            LocalDate scheduleDate,
            LocalTime scheduleTime,
            String site,
            String claimStatus,
            String contactNumber,
            Integer age,
            Integer householdSize,
            List<String> vulnerabilities, // pwd, senior, single-parent, pregnant
            List<DocumentView> documents) {
    }

    // ---------------------------------------------------------------- endpoints

    @GetMapping("/overview")
    public Overview overview() {
        List<ReliefRequest> all = reliefRequestRepository.findAll();
        List<ReliefRequest> line = queueOrder.servingOrder();

        long claimed = all.stream().filter(r -> !QueueOrderService.isWaiting(r)).count();
        long high = all.stream().filter(r -> QueueOrderService.priorityRank(r.getPriorityLevel()) == 0).count();
        long mid = all.stream().filter(r -> QueueOrderService.priorityRank(r.getPriorityLevel()) == 1).count();
        long low = all.size() - high - mid;

        DistributionView distribution = currentDistribution.current().map(AdminReliefQueueController::toView).orElse(null);
        ServingSlot serving = line.size() > 0 ? slot(line.get(0), 1) : null;
        ServingSlot next = line.size() > 1 ? slot(line.get(1), 2) : null;

        return new Overview(distribution, serving, next,
                new PriorityTotals(high, mid, low),
                new Counts(all.size(), all.size() - claimed, claimed));
    }

    /** Waiting households first in serving order, then claimed ones (newest first). */
    @GetMapping("/requests")
    public List<RequestRow> requests() {
        List<ReliefRequest> line = queueOrder.servingOrder();
        List<RequestRow> rows = new ArrayList<>();
        for (int i = 0; i < line.size(); i++) {
            rows.add(toRow(line.get(i), i + 1));
        }
        reliefRequestRepository.findAll().stream()
                .filter(r -> !QueueOrderService.isWaiting(r))
                .sorted(Comparator.comparing(ReliefRequest::getSubmittedAt,
                        Comparator.nullsLast(Comparator.<OffsetDateTime>naturalOrder())).reversed())
                .forEach(r -> rows.add(toRow(r, null)));
        return rows;
    }

    @PostMapping("/requests/{id}/claim")
    public ResponseEntity<Void> markClaimed(@PathVariable Long id) {
        return reliefRequestRepository.findById(id)
                .map(request -> {
                    request.setClaimStatus("CLAIMED");
                    reliefRequestRepository.save(request);
                    return ResponseEntity.noContent().<Void>build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/requests/{id}/documents/{kind}")
    public ResponseEntity<Resource> document(@PathVariable Long id, @PathVariable String kind) throws IOException {
        ReliefRequest request = reliefRequestRepository.findById(id).orElse(null);
        if (request == null) return ResponseEntity.notFound().build();

        Path file = storage.resolve(storedNameFor(request, kind));
        if (file == null) return ResponseEntity.notFound().build();

        String name = file.getFileName().toString().toLowerCase(Locale.ROOT);
        MediaType type = name.endsWith(".pdf") ? MediaType.APPLICATION_PDF
                : name.endsWith(".png") ? MediaType.IMAGE_PNG
                : MediaType.IMAGE_JPEG;
        return ResponseEntity.ok()
                .contentType(type)
                .contentLength(Files.size(file))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                .header(HttpHeaders.CACHE_CONTROL, "private, max-age=300")
                .body(new FileSystemResource(file));
    }

    // ---------------------------------------------------------------- helpers

    private static DistributionView toView(ReliefDistribution d) {
        // toString() works whether status is a String or an enum in ReliefDistribution.
        Object status = d.getStatus();
        return new DistributionView(d.getTitle(), d.getDistributionDate(), d.getLocation(), d.getCapacity(),
                status == null ? null : status.toString());
    }

    private static ServingSlot slot(ReliefRequest r, int queueNumber) {
        return new ServingSlot(queueNumber, r.getReferenceNumber(), r.getPriorityLevel());
    }

    private static String storedNameFor(ReliefRequest r, String kind) {
        return switch (kind) {
            case "validId" -> r.getValidIdFile();
            case "pwdId" -> r.getPwdIdFile();
            case "seniorCitizenId" -> r.getSeniorCitizenIdFile();
            case "singleParentId" -> r.getSingleParentIdFile();
            case "pregnancyRecord" -> r.getPregnancyRecordFile();
            default -> null;
        };
    }

    private RequestRow toRow(ReliefRequest r, Integer queueNumber) {
        List<String> vulnerabilities = new ArrayList<>();
        if (r.isPwd()) vulnerabilities.add("pwd");
        if (r.isSeniorCitizen()) vulnerabilities.add("senior");
        if (r.isSingleParent()) vulnerabilities.add("single-parent");
        if (r.isPregnantOrLactating()) vulnerabilities.add("pregnant");

        List<DocumentView> documents = new ArrayList<>();
        addDocument(documents, r, "pwdId", "PWD ID", r.getPwdIdFile());
        addDocument(documents, r, "seniorCitizenId", "Senior Citizen ID", r.getSeniorCitizenIdFile());
        addDocument(documents, r, "singleParentId", "Solo Parent ID", r.getSingleParentIdFile());
        addDocument(documents, r, "pregnancyRecord", "Medical Record", r.getPregnancyRecordFile());
        addDocument(documents, r, "validId", "Valid ID", r.getValidIdFile());

        return new RequestRow(
                r.getId(), r.getReferenceNumber(), r.getRepresentativeName(), r.getPriorityLevel(), queueNumber,
                r.getSubmittedAt(), r.getScheduleDate(), r.getScheduleTime(), r.getSite(), r.getClaimStatus(),
                r.getContactNumber(), r.getAge(), r.getHouseholdSize(), vulnerabilities, documents);
    }

    private void addDocument(List<DocumentView> out, ReliefRequest r, String kind, String label, String storedName) {
        Path file = storage.resolve(storedName);
        if (file == null) return;
        long size;
        try {
            size = Files.size(file);
        } catch (IOException e) {
            size = 0;
        }
        out.add(new DocumentView(kind, label, file.getFileName().toString(), size,
                "/admin/relief-queue/requests/" + r.getId() + "/documents/" + kind));
    }
}
