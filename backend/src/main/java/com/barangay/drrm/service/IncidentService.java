package com.barangay.drrm.service;

import com.barangay.drrm.model.Incident;
import com.barangay.drrm.model.UserProfile;
import com.barangay.drrm.repository.IncidentRepository;
import com.barangay.drrm.repository.UserProfileRepository;
import com.barangay.drrm.security.AuthenticatedUser;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.sql.DataSource;
import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.sql.Connection;
import java.sql.Statement;
import java.time.OffsetDateTime;
import java.time.Year;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.PriorityQueue;
import java.util.Set;
import java.util.UUID;

@Service
public class IncidentService {

    private static final Logger log = LoggerFactory.getLogger(IncidentService.class);

    public static final long MAX_EVIDENCE_SIZE_BYTES = 50L * 1024L * 1024L; // 50MB
    public static final String BDRRMC_HOTLINE = "0920-555-0102";

    private static final Set<String> VALID_CATEGORIES = Set.of(
            "FIRE", "CRIME", "MEDICAL", "RESCUE", "UTILITY", "OTHER", "FLOODING", "LANDSLIDE", "ROAD_BLOCKAGE");

    private static final Set<String> VALID_PRIORITIES = Set.of(
            "CRITICAL", "HIGH", "MEDIUM", "LOW");

    private static final Set<String> VALID_STATUSES = Set.of(
            "PENDING", "VERIFIED", "DISPATCHED", "IN_PROGRESS", "RESOLVED", "CLOSED", "DUPLICATE", "REJECTED");

    private static final Set<String> TERMINAL_STATUSES = Set.of(
            "RESOLVED", "CLOSED", "DUPLICATE", "REJECTED");

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            ".jpg", ".jpeg", ".png", ".mp4", ".mov");

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg", "image/jpg", "image/png", "video/mp4", "video/quicktime", "application/octet-stream");

    private static final List<String> QUICK_HAZARD_TAGS = List.of(
            "Trapped Individuals",
            "Blocked Road",
            "Downed Power Line",
            "Rising Flood Water",
            "Active fire/smoke");

    private static final List<SuggestedHotlineInfo> SUGGESTED_HOTLINES = List.of(
            new SuggestedHotlineInfo(
                    "national",
                    "National Emergency Hotline",
                    "911",
                    "Applicable for all life-threatening emergencies, urgent medical crises, and multi-agency rescues."),
            new SuggestedHotlineInfo(
                    "drrmo",
                    "Legazpi City DRRMO / Rescue",
                    "0920-555-0102 / (052) 480-1234",
                    "Applicable for typhoons, flooding, landslides, earthquakes, and search-and-rescue operations."),
            new SuggestedHotlineInfo(
                    "pnp",
                    "Legazpi City Police (PNP)",
                    "(052) 480-2222 / 0998-598-5952",
                    "Applicable for crimes in progress, physical threats, theft, disturbances, and traffic accidents."),
            new SuggestedHotlineInfo(
                    "bfp",
                    "Bureau of Fire Protection (BFP)",
                    "(052) 480-3333 / 0917-123-4567",
                    "Applicable for structural fires, grass/brush fires, gas leaks, and hazardous chemical spills."),
            new SuggestedHotlineInfo(
                    "barangay",
                    "Barangay Action Desk (Direct Line)",
                    "(052) 481-0005",
                    "Applicable for neighborhood disputes, clogged drainage, downed branches, streetlights, and local barangay assistance."));

    private final IncidentRepository incidentRepository;
    private final UserProfileRepository userProfileRepository;
    private final DataSource dataSource;
    private final Path uploadRoot;

    public IncidentService(
            IncidentRepository incidentRepository,
            String uploadDir) {
        this(incidentRepository, null, null, uploadDir);
    }

    @Autowired
    public IncidentService(
            IncidentRepository incidentRepository,
            UserProfileRepository userProfileRepository,
            DataSource dataSource,
            @Value("${drrm.uploads.dir:uploads/incidents}") String uploadDir) {
        this.incidentRepository = incidentRepository;
        this.userProfileRepository = userProfileRepository;
        this.dataSource = dataSource;
        this.uploadRoot = Path.of(uploadDir).toAbsolutePath().normalize();
    }

    @EventListener(ApplicationReadyEvent.class)
    public void syncLegacyCheckConstraints() {
        if (dataSource == null) {
            return;
        }
        try (Connection conn = dataSource.getConnection(); Statement stmt = conn.createStatement()) {
            stmt.execute("ALTER TABLE incidents DROP CONSTRAINT IF EXISTS incidents_category_check");
            stmt.execute(
                    "ALTER TABLE incidents ADD CONSTRAINT incidents_category_check CHECK (category IN ('FIRE','CRIME','MEDICAL','RESCUE','UTILITY','OTHER','FLOODING','LANDSLIDE','ROAD_BLOCKAGE'))");
            stmt.execute("ALTER TABLE incidents DROP CONSTRAINT IF EXISTS incidents_status_check");
            stmt.execute(
                    "ALTER TABLE incidents ADD CONSTRAINT incidents_status_check CHECK (status IN ('PENDING','VERIFIED','DISPATCHED','IN_PROGRESS','RESOLVED','CLOSED','DUPLICATE','REJECTED'))");
            for (String legacyCol : List.of("original_name", "size_bytes", "stored_name")) {
                try {
                    stmt.execute("ALTER TABLE incident_evidence ALTER COLUMN " + legacyCol + " DROP NOT NULL");
                } catch (Exception ignored) {
                    // Column does not exist on fresh schemas
                }
            }
        } catch (Exception e) {
            log.warn("Could not update incidents check constraints: {}", e.getMessage());
        }
    }

    @Transactional
    public IncidentResponse createIncident(CreateIncidentRequest request, List<MultipartFile> files) {
        return createIncident(request, files, null);
    }

    @Transactional
    public IncidentResponse createIncident(CreateIncidentRequest request, List<MultipartFile> files, UUID userId) {
        if (request == null) {
            throw new IncidentValidationException("Incident report payload is required.");
        }

        UserProfile owner = (userId != null && userProfileRepository != null)
                ? userProfileRepository.findById(userId).orElse(null)
                : null;

        boolean isSos = Boolean.TRUE.equals(request.isSos());
        String category = normalizeCategory(request.category(), isSos);
        String priority = resolvePriority(request.priority(), request.severityScore(), isSos);
        int severityScore = severityForPriority(priority);
        String slaTarget = slaForPriority(priority);

        String description = trimToNull(request.description());
        if (description == null) {
            if (isSos) {
                description = "SOS Emergency Alert triggered by resident.";
            } else {
                throw new IncidentValidationException("Incident description is required.");
            }
        }

        String locationText = trimToNull(request.locationText());
        if (locationText == null && owner != null) {
            locationText = trimToNull(owner.getAddress());
        }
        Double latitude = request.latitude();
        Double longitude = request.longitude();
        if (locationText == null && (latitude == null || longitude == null)) {
            if (isSos) {
                locationText = "SOS Alert (Location pending verification)";
            } else {
                throw new IncidentValidationException("Provide either a Purok/landmark location or GPS coordinates.");
            }
        }

        String reporterName = trimToNull(request.reporterName());
        if (reporterName == null && owner != null) {
            reporterName = trimToNull(owner.getFullName());
        }
        String reporterContact = trimToNull(request.reporterContact());
        if (reporterContact == null && owner != null) {
            reporterContact = trimToNull(owner.getContactNumber());
        }
        if (!isSos) {
            if (reporterName == null) {
                throw new IncidentValidationException("Reporter full name is required.");
            }
            if (reporterContact == null) {
                throw new IncidentValidationException("Reporter mobile number is required.");
            }
        }

        OffsetDateTime now = OffsetDateTime.now();
        Incident incident = new Incident();
        incident.setUser(owner);
        incident.setCategory(category);
        incident.setSubCategory(trimToNull(request.subCategory()));
        incident.setPriority(priority);
        incident.setSeverityScore(severityScore);
        incident.setSlaTarget(slaTarget);
        incident.setDescription(description);
        incident.setVisibleHazards(trimToNull(request.visibleHazards()));
        incident.setEstimatedAffectedPeople(request.estimatedAffectedPeople());
        incident.setReporterName(reporterName != null ? reporterName : "SOS Caller");
        incident.setReporterAffiliation(trimToNull(request.reporterAffiliation()));
        incident.setReporterContact(reporterContact);
        incident.setKeepConfidential(Boolean.TRUE.equals(request.keepConfidential()));
        incident.setStatus("PENDING");
        incident.setLatitude(latitude != null ? latitude : 13.1391);
        incident.setLongitude(longitude != null ? longitude : 123.7438);
        incident.setGpsAccuracyMeters(request.gpsAccuracyMeters());
        incident.setLocationText(locationText != null ? locationText
                : formatCoordinateFallback(incident.getLatitude(), incident.getLongitude()));
        incident.setSubCategory(trimToNull(request.subCategory()));
        incident.setObservedAt(request.observedAt() != null ? request.observedAt() : now);

        boolean authoritiesNotified = Boolean.TRUE.equals(request.authoritiesNotified());
        incident.setAuthoritiesNotified(authoritiesNotified);
        String detail = trimToNull(request.authoritiesNotifiedDetail());
        if (detail == null) {
            detail = authoritiesNotified ? "Yes (Police / 911 / BFP)" : "No (Handled by Barangay Desk)";
        }
        incident.setAuthoritiesNotifiedDetail(detail);
        incident.setIsSos(isSos);
        incident.setReportedAt(now);
        incident.setUpdatedAt(now);

        if (request.hazardTags() != null && !request.hazardTags().isEmpty()) {
            List<String> cleanTags = request.hazardTags().stream()
                    .filter(Objects::nonNull)
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .distinct()
                    .toList();
            incident.setHazardTags(new ArrayList<>(cleanTags));
        }

        Incident saved = incidentRepository.saveAndFlush(incident);
        String referenceNumber = generateUniqueReferenceNumber(saved.getId(), now.getYear());
        String queueingNumber = generateQueueingNumber(priority, saved.getId());
        saved.setReferenceNumber(referenceNumber);
        saved.setQueueingNumber(queueingNumber);

        String actor = Boolean.TRUE.equals(saved.getKeepConfidential()) ? "Confidential Reporter"
                : saved.getReporterName();
        String initialNote = isSos
                ? "SOS emergency report routed directly to Barangay DRRM Triage Queue."
                : "Incident report submitted to Barangay DRRM Triage Queue (" + slaTarget + ").";
        saved.addTimelineEntry("PENDING", isSos ? "SOS_SUBMITTED" : "REPORT_SUBMITTED", initialNote, actor);

        if (files != null && !files.isEmpty()) {
            storeEvidenceFiles(saved, files, actor);
        }

        saved = incidentRepository.save(saved);
        return toResponse(saved, true);
    }

    @Transactional
    public IncidentResponse createSosIncident(SosIncidentRequest request) {
        return createSosIncident(request, null);
    }

    @Transactional
    public IncidentResponse createSosIncident(SosIncidentRequest request, UUID userId) {
        CreateIncidentRequest createRequest = new CreateIncidentRequest(
                request != null && trimToNull(request.category()) != null ? request.category() : "RESCUE",
                "CRITICAL",
                4,
                request != null && trimToNull(request.description()) != null
                        ? request.description()
                        : "SOS Emergency Alert: Immediate barangay assistance requested.",
                request != null ? request.visibleHazards() : null,
                request != null ? request.estimatedAffectedPeople() : null,
                request != null ? request.reporterName() : null,
                request != null ? request.reporterAffiliation() : "Resident",
                request != null ? request.reporterContact() : null,
                request != null && Boolean.TRUE.equals(request.keepConfidential()),
                request != null ? request.latitude() : null,
                request != null ? request.longitude() : null,
                request != null ? request.gpsAccuracyMeters() : null,
                request != null ? request.locationText() : null,
                OffsetDateTime.now(),
                request != null && Boolean.TRUE.equals(request.authoritiesNotified()),
                null,
                true,
                List.of(),
                null);
        return createIncident(createRequest, List.of(), userId);
    }

    @Transactional(readOnly = true)
    public List<IncidentResponse> getIncidentsForUser(UUID userId) {
        return incidentRepository.findByUserIdOrderByReportedAtDesc(userId).stream()
                .map(incident -> toResponse(incident, true))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<IncidentResponse> getIncidents(String scope, String status, String category, String priority,
            String query, String view) {
        boolean includePrivate = "admin".equalsIgnoreCase(view);

        Specification<Incident> spec = Specification.where((root, q, cb) -> cb.conjunction());

        if (status != null && !status.isBlank()) {
            String normalizedStatus = normalizeStatus(status);
            spec = spec.and((root, q, cb) -> cb.equal(cb.upper(root.get("status")), normalizedStatus));
        } else if (scope != null && !scope.isBlank()) {
            String normalizedScope = scope.trim().toUpperCase(Locale.ROOT);
            if ("ACTIVE".equals(normalizedScope)) {
                spec = spec.and((root, q, cb) -> cb.not(cb.upper(root.get("status")).in(TERMINAL_STATUSES)));
            } else if ("RESOLVED".equals(normalizedScope)) {
                spec = spec.and((root, q, cb) -> cb.upper(root.get("status")).in(Set.of("RESOLVED", "CLOSED")));
            } else if (!"ALL".equals(normalizedScope)) {
                throw new IncidentValidationException(
                        "Invalid scope '" + scope + "'. Expected ACTIVE, RESOLVED, or ALL.");
            }
        }

        if (category != null && !category.isBlank()) {
            String normalizedCat = normalizeCategory(category, false);
            spec = spec.and((root, q, cb) -> cb.equal(cb.upper(root.get("category")), normalizedCat));
        }

        if (priority != null && !priority.isBlank()) {
            String normalizedPriority = resolvePriority(priority, null, false);
            spec = spec.and((root, q, cb) -> cb.equal(cb.upper(root.get("priority")), normalizedPriority));
        }

        if (query != null && !query.isBlank()) {
            String likePattern = "%" + query.trim().toLowerCase(Locale.ROOT) + "%";
            spec = spec.and((root, q, cb) -> cb.or(
                    cb.like(cb.lower(cb.coalesce(root.get("referenceNumber"), "")), likePattern),
                    cb.like(cb.lower(cb.coalesce(root.get("queueingNumber"), "")), likePattern),
                    cb.like(cb.lower(cb.coalesce(root.get("locationText"), "")), likePattern),
                    cb.like(cb.lower(cb.coalesce(root.get("description"), "")), likePattern)));
        }

        List<Incident> results = incidentRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "reportedAt"));
        return results.stream().map(incident -> toResponse(incident, includePrivate)).toList();
    }

    @Transactional(readOnly = true)
    public List<IncidentResponse> getTriageQueue() {
        List<Incident> all = incidentRepository.findAll();
        Comparator<Incident> triageComparator = (a, b) -> {
            boolean aTerminal = isTerminalStatus(a.getStatus());
            boolean bTerminal = isTerminalStatus(b.getStatus());
            if (aTerminal != bTerminal) {
                return aTerminal ? 1 : -1;
            }
            int sevCompare = Integer.compare(
                    b.getSeverityScore() != null ? b.getSeverityScore() : 0,
                    a.getSeverityScore() != null ? a.getSeverityScore() : 0);
            if (sevCompare != 0) {
                return sevCompare;
            }
            OffsetDateTime aTime = a.getReportedAt() != null ? a.getReportedAt() : OffsetDateTime.MIN;
            OffsetDateTime bTime = b.getReportedAt() != null ? b.getReportedAt() : OffsetDateTime.MIN;
            return aTerminal ? bTime.compareTo(aTime) : aTime.compareTo(bTime);
        };

        PriorityQueue<Incident> triageHeap = new PriorityQueue<>(Math.max(1, all.size()), triageComparator);
        triageHeap.addAll(all);

        List<IncidentResponse> ordered = new ArrayList<>(all.size());
        while (!triageHeap.isEmpty()) {
            ordered.add(toResponse(triageHeap.poll(), true));
        }
        return ordered;
    }

    @Transactional(readOnly = true)
    public IncidentResponse getIncident(String identifier, String view) {
        return getIncident(identifier, view, null, "admin".equalsIgnoreCase(view));
    }

    @Transactional(readOnly = true)
    public IncidentResponse getIncident(String identifier, String view, UUID requesterId, boolean isAdmin) {
        Incident incident = findByIdentifier(identifier);
        boolean isOwner = requesterId != null && incident.getUser() != null && requesterId.equals(incident.getUser().getId());
        boolean includePrivate = isAdmin || isOwner;
        return toResponse(incident, includePrivate);
    }

    @Transactional(readOnly = true)
    public IncidentSummaryResponse getSummary() {
        List<Incident> all = incidentRepository.findAll();
        long total = all.size();
        long active = all.stream().filter(i -> !isTerminalStatus(i.getStatus())).count();
        long resolved = all.stream().filter(i -> isTerminalStatus(i.getStatus())).count();

        Map<String, Long> byCategory = new LinkedHashMap<>();
        for (String cat : List.of("FIRE", "CRIME", "MEDICAL", "RESCUE", "UTILITY", "OTHER")) {
            byCategory.put(cat, 0L);
        }
        Map<String, Long> byPriority = new LinkedHashMap<>();
        for (String prio : List.of("CRITICAL", "HIGH", "MEDIUM", "LOW")) {
            byPriority.put(prio, 0L);
        }
        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (String st : List.of("PENDING", "VERIFIED", "DISPATCHED", "IN_PROGRESS", "RESOLVED", "CLOSED", "DUPLICATE",
                "REJECTED")) {
            byStatus.put(st, 0L);
        }

        for (Incident inc : all) {
            String cat = inc.getCategory() != null ? inc.getCategory().toUpperCase(Locale.ROOT) : "OTHER";
            byCategory.merge(cat, 1L, Long::sum);

            String prio = inc.getPriority() != null
                    ? inc.getPriority().toUpperCase(Locale.ROOT)
                    : priorityFromSeverity(inc.getSeverityScore());
            byPriority.merge(prio, 1L, Long::sum);

            String st = inc.getStatus() != null ? inc.getStatus().toUpperCase(Locale.ROOT) : "PENDING";
            byStatus.merge(st, 1L, Long::sum);
        }

        return new IncidentSummaryResponse(total, active, resolved, byCategory, byPriority, byStatus);
    }

    @Transactional
    public IncidentResponse updateIncidentStatus(String identifier, UpdateIncidentStatusRequest request) {
        if (request == null) {
            throw new IncidentValidationException("Status update payload is required.");
        }
        Incident incident = findByIdentifier(identifier);

        String newStatus = trimToNull(request.status()) != null
                ? normalizeStatus(request.status())
                : incident.getStatus();
        String previousStatus = incident.getStatus();

        incident.setStatus(newStatus);
        if (request.assignedResponseUnit() != null) {
            incident.setAssignedResponseUnit(trimToNull(request.assignedResponseUnit()));
        }
        if (request.dispatchUpdate() != null) {
            incident.setDispatchUpdate(trimToNull(request.dispatchUpdate()));
        }
        if (request.adminNotes() != null) {
            incident.setAdminNotes(trimToNull(request.adminNotes()));
        }

        String actor = trimToNull(request.actor()) != null ? request.actor().trim() : "Barangay Action Center";
        String note = trimToNull(request.note());
        if (note == null) {
            if (!newStatus.equals(previousStatus)) {
                note = "Status updated from " + previousStatus + " to " + newStatus + ".";
            } else if (trimToNull(request.dispatchUpdate()) != null) {
                note = "Dispatch update: " + request.dispatchUpdate().trim();
            } else {
                note = "Incident record updated by dispatcher.";
            }
        }
        String eventType = !newStatus.equals(previousStatus) ? "STATUS_CHANGED" : "DISPATCH_UPDATED";
        incident.addTimelineEntry(newStatus, eventType, note, actor);

        Incident saved = incidentRepository.save(incident);
        return toResponse(saved, true);
    }

    @Transactional
    public IncidentResponse addFollowUp(String identifier, FollowUpRequest request) {
        return addFollowUp(identifier, request, null);
    }

    @Transactional
    public IncidentResponse addFollowUp(String identifier, FollowUpRequest request, AuthenticatedUser caller) {
        if (request == null || trimToNull(request.message()) == null) {
            throw new IncidentValidationException("Follow-up message is required.");
        }
        Incident incident = findByIdentifier(identifier);
        assertCanMutateOwnedIncident(incident, caller);

        if (request.estimatedAffectedPeople() != null) {
            incident.setEstimatedAffectedPeople(request.estimatedAffectedPeople());
        }
        if (trimToNull(request.visibleHazards()) != null) {
            incident.setVisibleHazards(request.visibleHazards().trim());
        }

        String actor = trimToNull(request.reporterName());
        if (actor == null) {
            actor = Boolean.TRUE.equals(incident.getKeepConfidential())
                    ? "Confidential Reporter"
                    : (incident.getReporterName() != null ? incident.getReporterName() : "Reporter");
        }

        incident.addTimelineEntry(incident.getStatus(), "FOLLOW_UP", request.message().trim(), actor);
        Incident saved = incidentRepository.save(incident);
        return toResponse(saved, false);
    }

    @Transactional
    public IncidentResponse uploadEvidence(String identifier, List<MultipartFile> files) {
        return uploadEvidence(identifier, files, null);
    }

    @Transactional
    public IncidentResponse uploadEvidence(String identifier, List<MultipartFile> files, AuthenticatedUser caller) {
        if (files == null || files.isEmpty() || files.stream().allMatch(MultipartFile::isEmpty)) {
            throw new IncidentValidationException("At least one photo or video file (JPG, PNG, MP4, MOV) is required.");
        }
        Incident incident = findByIdentifier(identifier);
        assertCanMutateOwnedIncident(incident, caller);
        String actor = Boolean.TRUE.equals(incident.getKeepConfidential())
                ? "Confidential Reporter"
                : (incident.getReporterName() != null ? incident.getReporterName() : "Reporter");

        storeEvidenceFiles(incident, files, actor);
        Incident saved = incidentRepository.save(incident);
        return toResponse(saved, false);
    }

    private static void assertCanMutateOwnedIncident(Incident incident, AuthenticatedUser caller) {
        if (incident.getUser() == null) {
            return;
        }
        if (caller == null || (!caller.isAdmin() && !caller.userId().equals(incident.getUser().getId()))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Only the reporting resident or an admin can update this incident.");
        }
    }

    @Transactional(readOnly = true)
    public EvidenceDownload loadEvidenceFile(String identifier, String attachmentId) {
        Incident incident = findByIdentifier(identifier);
        Incident.EvidenceAttachment attachment = incident.getEvidenceFiles().stream()
                .filter(e -> e.getAttachmentId().equals(attachmentId))
                .findFirst()
                .orElseThrow(() -> new IncidentNotFoundException("Evidence attachment not found: " + attachmentId));

        Path filePath = resolveStoredEvidence(attachment.getStoragePath());
        if (!filePath.startsWith(uploadRoot) || !Files.isRegularFile(filePath)) {
            throw new IncidentNotFoundException("Evidence file is unavailable on disk: " + attachment.getFileName());
        }

        try {
            Resource resource = new UrlResource(filePath.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new IncidentNotFoundException("Evidence file cannot be read: " + attachment.getFileName());
            }
            return new EvidenceDownload(resource, attachment.getFileName(), attachment.getContentType());
        } catch (MalformedURLException e) {
            throw new IncidentNotFoundException("Invalid evidence file location.");
        }
    }

    /**
     * Stored evidence path under the uploads folder. Older rows hold the full path from whichever machine
     * saved them (e.g. a Windows dev laptop), so for those only the last "folder/file" part is kept.
     */
    Path resolveStoredEvidence(String storedPath) {
        Path stored = Path.of(storedPath.replace('\\', '/'));
        if (stored.isAbsolute() || storedPath.contains(":") || storedPath.startsWith("/")) {
            int n = stored.getNameCount();
            stored = n >= 2 ? stored.subpath(n - 2, n) : stored.getFileName();
        }
        return uploadRoot.resolve(stored).normalize();
    }

    @Transactional
    public void deleteIncident(String identifier) {
        Incident incident = findByIdentifier(identifier);
        incidentRepository.delete(incident);
    }

    public IncidentMetadataResponse getIncidentMetadata() {
        return new IncidentMetadataResponse(
                List.of("FIRE", "CRIME", "MEDICAL", "RESCUE", "UTILITY", "OTHER"),
                List.of(
                        new PriorityInfo("CRITICAL", "CRITICAL (Priority 1)", "Life-threatening emergency",
                                "Immediate Life-Safety Dispatch"),
                        new PriorityInfo("HIGH", "HIGH (Priority 2)", "Urgent hazard / active risk",
                                "SLA: < 15 mins dispatch"),
                        new PriorityInfo("MEDIUM", "MEDIUM (Priority 3)", "Needs timely attention",
                                "Est. Dispatch < 45 mins"),
                        new PriorityInfo("LOW", "LOW (Priority 4)", "Minor / routine maintenance",
                                "Scheduled Maintenance Queue")),
                QUICK_HAZARD_TAGS,
                BDRRMC_HOTLINE,
                SUGGESTED_HOTLINES);
    }

    private Incident findByIdentifier(String identifier) {
        String clean = trimToNull(identifier);
        if (clean == null) {
            throw new IncidentValidationException("Incident identifier is required.");
        }
        if (clean.chars().allMatch(Character::isDigit)) {
            try {
                long id = Long.parseLong(clean);
                return incidentRepository.findById(id)
                        .orElseThrow(() -> new IncidentNotFoundException("Incident not found with ID: " + clean));
            } catch (NumberFormatException ignored) {
                // Fall through to reference lookup
            }
        }
        return incidentRepository.findByReferenceNumberIgnoreCase(clean)
                .or(() -> incidentRepository.findByQueueingNumberIgnoreCase(clean))
                .orElseThrow(() -> new IncidentNotFoundException("Incident not found: " + clean));
    }

    private void storeEvidenceFiles(Incident incident, List<MultipartFile> files, String actor) {
        String folderKey = incident.getReferenceNumber() != null
                ? incident.getReferenceNumber()
                : "INC-" + incident.getId();
        Path targetDir = uploadRoot.resolve(folderKey).normalize();
        if (!targetDir.startsWith(uploadRoot)) {
            throw new IncidentValidationException("Invalid storage folder.");
        }

        try {
            Files.createDirectories(targetDir);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to create upload directory for incident evidence.", e);
        }

        int uploadedCount = 0;
        for (MultipartFile file : files) {
            if (file == null || file.isEmpty()) {
                continue;
            }
            if (file.getSize() > MAX_EVIDENCE_SIZE_BYTES) {
                throw new IncidentValidationException(
                        "Evidence file '" + file.getOriginalFilename() + "' exceeds 50MB limit.");
            }

            String originalName = sanitizeFilename(file.getOriginalFilename());
            String extension = extractExtension(originalName);
            if (!ALLOWED_EXTENSIONS.contains(extension)) {
                throw new IncidentValidationException(
                        "Unsupported file format '" + originalName + "'. Allowed formats: JPG, PNG, MP4, MOV.");
            }

            String contentType = file.getContentType() != null
                    ? file.getContentType().toLowerCase(Locale.ROOT)
                    : inferContentType(extension);
            if (!ALLOWED_CONTENT_TYPES.contains(contentType)) {
                throw new IncidentValidationException("Unsupported media type: " + contentType);
            }
            if ("application/octet-stream".equals(contentType)) {
                contentType = inferContentType(extension);
            }

            String attachmentId = UUID.randomUUID().toString();
            Path destFile = targetDir.resolve(attachmentId + "-" + originalName).normalize();
            if (!destFile.startsWith(targetDir)) {
                throw new IncidentValidationException("Invalid evidence filename.");
            }

            try (InputStream in = file.getInputStream()) {
                Files.copy(in, destFile, StandardCopyOption.REPLACE_EXISTING);
            } catch (IOException e) {
                throw new IllegalStateException("Failed to store evidence file: " + originalName, e);
            }

            incident.addEvidenceAttachment(new Incident.EvidenceAttachment(
                    attachmentId,
                    originalName,
                    contentType,
                    file.getSize(),
                    destFile.toString(),
                    OffsetDateTime.now()));
            uploadedCount++;
        }

        if (uploadedCount > 0) {
            incident.addTimelineEntry(
                    incident.getStatus(),
                    "EVIDENCE_UPLOADED",
                    uploadedCount + " evidence file(s) attached.",
                    actor);
        }
    }

    private IncidentResponse toResponse(Incident incident, boolean includePrivate) {
        String prio = incident.getPriority() != null
                ? incident.getPriority()
                : priorityFromSeverity(incident.getSeverityScore());
        String sla = incident.getSlaTarget() != null ? incident.getSlaTarget() : slaForPriority(prio);

        boolean confidential = Boolean.TRUE.equals(incident.getKeepConfidential());
        String displayName = (confidential && !includePrivate) ? "Confidential Reporter" : incident.getReporterName();
        String displayAffiliation = (confidential && !includePrivate) ? null : incident.getReporterAffiliation();
        // Never expose raw reporter contact numbers on public/unprivileged responses.
        String displayContact = includePrivate ? incident.getReporterContact() : null;

        String ref = incident.getReferenceNumber() != null
                ? incident.getReferenceNumber()
                : "INC-" + incident.getId();

        List<EvidenceDto> evidence = incident.getEvidenceFiles().stream()
                .map(att -> new EvidenceDto(
                        att.getAttachmentId(),
                        att.getFileName(),
                        att.getContentType(),
                        att.getFileSizeBytes(),
                        "/api/incidents/" + ref + "/evidence/" + att.getAttachmentId(),
                        att.getUploadedAt()))
                .toList();

        List<TimelineDto> timeline = incident.getTimeline().stream()
                .map(entry -> new TimelineDto(
                        entry.getStatus(),
                        entry.getEventType(),
                        entry.getNote(),
                        entry.getActor(),
                        entry.getCreatedAt()))
                .toList();

        EmergencyGuidanceDto guidance = buildEmergencyGuidance(incident.getCategory(), prio);

        return new IncidentResponse(
                incident.getId(),
                ref,
                incident.getQueueingNumber(),
                incident.getCategory(),
                prio,
                incident.getSeverityScore(),
                sla,
                incident.getStatus(),
                !isTerminalStatus(incident.getStatus()),
                incident.getDescription(),
                incident.getVisibleHazards(),
                incident.getEstimatedAffectedPeople(),
                List.copyOf(incident.getHazardTags()),
                displayName,
                displayAffiliation,
                displayContact,
                confidential,
                incident.getLatitude(),
                incident.getLongitude(),
                incident.getGpsAccuracyMeters(),
                incident.getLocationText(),
                incident.getObservedAt(),
                Boolean.TRUE.equals(incident.getAuthoritiesNotified()),
                incident.getAuthoritiesNotifiedDetail(),
                Boolean.TRUE.equals(incident.getIsSos()),
                incident.getAssignedResponseUnit(),
                incident.getDispatchUpdate(),
                includePrivate ? incident.getAdminNotes() : null,
                incident.getReportedAt(),
                incident.getUpdatedAt(),
                evidence,
                timeline,
                guidance,
                incident.getSubCategory());
    }

    private EmergencyGuidanceDto buildEmergencyGuidance(String category, String priority) {
        if (!"CRITICAL".equalsIgnoreCase(priority)) {
            return new EmergencyGuidanceDto(false, "NONE", null, null, List.of());
        }
        String cat = category != null ? category.toUpperCase(Locale.ROOT) : "OTHER";
        if ("CRIME".equals(cat) || "MEDICAL".equals(cat) || "OTHER".equals(cat)) {
            return new EmergencyGuidanceDto(
                    true,
                    "CALL_EMERGENCY_HOTLINE",
                    "/hotlines",
                    "Critical emergency detected. Call the primary emergency hotline or fallback numbers immediately, or continue to Disaster Safeway.",
                    SUGGESTED_HOTLINES.subList(0, Math.min(3, SUGGESTED_HOTLINES.size())));
        }
        return new EmergencyGuidanceDto(
                true,
                "CRITICAL_ALERT_POPUP",
                "/evacuation-plans",
                "Critical hazard reported. Access Disaster Safeway for immediate evacuation facilities and emergency hotlines.",
                SUGGESTED_HOTLINES);
    }

    private String generateUniqueReferenceNumber(Long id, int year) {
        int currentYear = year > 0 ? year : Year.now().getValue();
        long seq = id != null ? id : 1L;
        String candidate = String.format("BRGY-%d-%03d", currentYear, seq);
        while (incidentRepository.existsByReferenceNumberIgnoreCase(candidate)) {
            seq++;
            candidate = String.format("BRGY-%d-%03d", currentYear, seq);
        }
        return candidate;
    }

    private String generateQueueingNumber(String priority, Long id) {
        int pNum = switch (priority) {
            case "CRITICAL" -> 1;
            case "HIGH" -> 2;
            case "MEDIUM" -> 3;
            default -> 4;
        };
        long seq = id != null ? id : 1L;
        return String.format("INC - P%d - %03d", pNum, seq);
    }

    private static String normalizeCategory(String category, boolean isSos) {
        String clean = trimToNull(category);
        if (clean == null) {
            if (isSos) {
                return "RESCUE";
            }
            throw new IncidentValidationException(
                    "Incident category is required (FIRE, CRIME, MEDICAL, RESCUE, UTILITY, OTHER).");
        }
        String upper = clean.toUpperCase(Locale.ROOT);
        if (!VALID_CATEGORIES.contains(upper)) {
            throw new IncidentValidationException(
                    "Invalid incident category '" + category
                            + "'. Allowed: FIRE, CRIME, MEDICAL, RESCUE, UTILITY, OTHER.");
        }
        return upper;
    }

    private static String resolvePriority(String priority, Integer severityScore, boolean isSos) {
        if (isSos && trimToNull(priority) == null && severityScore == null) {
            return "CRITICAL";
        }
        String clean = trimToNull(priority);
        if (clean != null) {
            String upper = clean.toUpperCase(Locale.ROOT);
            return switch (upper) {
                case "CRITICAL", "P1", "1" -> "CRITICAL";
                case "HIGH", "P2", "2" -> "HIGH";
                case "MEDIUM", "P3", "3" -> "MEDIUM";
                case "LOW", "P4", "4" -> "LOW";
                default -> throw new IncidentValidationException(
                        "Invalid priority '" + priority + "'. Allowed: CRITICAL, HIGH, MEDIUM, LOW.");
            };
        }
        if (severityScore != null) {
            return priorityFromSeverity(severityScore);
        }
        throw new IncidentValidationException("Urgency/priority level is required (CRITICAL, HIGH, MEDIUM, LOW).");
    }

    private static String priorityFromSeverity(Integer severityScore) {
        if (severityScore == null)
            return "MEDIUM";
        if (severityScore >= 4)
            return "CRITICAL";
        if (severityScore == 3)
            return "HIGH";
        if (severityScore == 2)
            return "MEDIUM";
        return "LOW";
    }

    private static int severityForPriority(String priority) {
        return switch (priority) {
            case "CRITICAL" -> 4;
            case "HIGH" -> 3;
            case "MEDIUM" -> 2;
            default -> 1;
        };
    }

    private static String slaForPriority(String priority) {
        return switch (priority) {
            case "CRITICAL" -> "CRITICAL (PRIORITY 1) • Immediate Life-Safety Dispatch";
            case "HIGH" -> "SLA: < 15 mins dispatch";
            case "MEDIUM" -> "Est. Dispatch < 45 mins";
            default -> "Scheduled Maintenance Queue";
        };
    }

    private static String normalizeStatus(String status) {
        String clean = trimToNull(status);
        if (clean == null) {
            throw new IncidentValidationException("Status value cannot be blank.");
        }
        String upper = clean.toUpperCase(Locale.ROOT);
        if (!VALID_STATUSES.contains(upper)) {
            throw new IncidentValidationException(
                    "Invalid status '" + status + "'. Allowed: " + String.join(", ", VALID_STATUSES));
        }
        return upper;
    }

    private static boolean isTerminalStatus(String status) {
        return status != null && TERMINAL_STATUSES.contains(status.toUpperCase(Locale.ROOT));
    }

    private static String formatCoordinateFallback(Double lat, Double lng) {
        return String.format(Locale.ROOT, "GPS Pin (%.5f, %.5f)", lat, lng);
    }

    private static String trimToNull(String value) {
        if (value == null)
            return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private static String sanitizeFilename(String originalFilename) {
        String base = originalFilename != null ? Path.of(originalFilename).getFileName().toString() : "evidence.bin";
        String cleaned = base.replaceAll("[^a-zA-Z0-9._-]", "_");
        return cleaned.isBlank() ? "evidence.bin" : cleaned;
    }

    private static String extractExtension(String filename) {
        int idx = filename.lastIndexOf('.');
        return idx >= 0 ? filename.substring(idx).toLowerCase(Locale.ROOT) : "";
    }

    private static String inferContentType(String extension) {
        return switch (extension) {
            case ".jpg", ".jpeg" -> "image/jpeg";
            case ".png" -> "image/png";
            case ".mp4" -> "video/mp4";
            case ".mov" -> "video/quicktime";
            default -> "application/octet-stream";
        };
    }

    // ── Request / Response DTOs ─────────────────────────────────────────────

    public record CreateIncidentRequest(
            String category,
            String priority,
            Integer severityScore,
            String description,
            String visibleHazards,
            Integer estimatedAffectedPeople,
            String reporterName,
            String reporterAffiliation,
            String reporterContact,
            Boolean keepConfidential,
            Double latitude,
            Double longitude,
            Double gpsAccuracyMeters,
            String locationText,
            OffsetDateTime observedAt,
            Boolean authoritiesNotified,
            String authoritiesNotifiedDetail,
            Boolean isSos,
            List<String> hazardTags,
            String subCategory) {
    }

    public record SosIncidentRequest(
            String category,
            String description,
            String visibleHazards,
            Integer estimatedAffectedPeople,
            String reporterName,
            String reporterAffiliation,
            String reporterContact,
            Boolean keepConfidential,
            Double latitude,
            Double longitude,
            Double gpsAccuracyMeters,
            String locationText,
            Boolean authoritiesNotified) {
    }

    public record UpdateIncidentStatusRequest(
            String status,
            String assignedResponseUnit,
            String dispatchUpdate,
            String adminNotes,
            String note,
            String actor) {
    }

    public record FollowUpRequest(
            String message,
            String reporterName,
            String visibleHazards,
            Integer estimatedAffectedPeople) {
    }

    public record EvidenceDto(
            String attachmentId,
            String fileName,
            String contentType,
            Long fileSizeBytes,
            String downloadUrl,
            OffsetDateTime uploadedAt) {
    }

    public record TimelineDto(
            String status,
            String eventType,
            String note,
            String actor,
            OffsetDateTime createdAt) {
    }

    public record EmergencyGuidanceDto(
            boolean requiresEmergencyRedirect,
            String emergencyAction,
            String safewayRedirectPath,
            String advisoryMessage,
            List<SuggestedHotlineInfo> hotlines) {
    }

    public record IncidentResponse(
            Long id,
            String referenceNumber,
            String queueingNumber,
            String category,
            String priority,
            Integer severityScore,
            String slaTarget,
            String status,
            boolean active,
            String description,
            String visibleHazards,
            Integer estimatedAffectedPeople,
            List<String> hazardTags,
            String reporterName,
            String reporterAffiliation,
            String reporterContact,
            boolean keepConfidential,
            Double latitude,
            Double longitude,
            Double gpsAccuracyMeters,
            String locationText,
            OffsetDateTime observedAt,
            boolean authoritiesNotified,
            String authoritiesNotifiedDetail,
            boolean isSos,
            String assignedResponseUnit,
            String dispatchUpdate,
            String adminNotes,
            OffsetDateTime reportedAt,
            OffsetDateTime updatedAt,
            List<EvidenceDto> evidenceFiles,
            List<TimelineDto> timeline,
            EmergencyGuidanceDto emergencyGuidance,
            String subCategory) {
    }

    public record IncidentSummaryResponse(
            long totalReports,
            long activeReports,
            long resolvedReports,
            Map<String, Long> byCategory,
            Map<String, Long> byPriority,
            Map<String, Long> byStatus) {
    }

    public record PriorityInfo(
            String value,
            String label,
            String description,
            String slaTarget) {
    }

    public record SuggestedHotlineInfo(
            String id,
            String name,
            String numbers,
            String appliesTo) {
    }

    public record IncidentMetadataResponse(
            List<String> categories,
            List<PriorityInfo> priorities,
            List<String> hazardTags,
            String bdrrmcHotline,
            List<SuggestedHotlineInfo> suggestedHotlines) {
    }

    public record EvidenceDownload(
            Resource resource,
            String fileName,
            String contentType) {
    }

    public static class IncidentNotFoundException extends RuntimeException {
        public IncidentNotFoundException(String message) {
            super(message);
        }
    }

    public static class IncidentValidationException extends RuntimeException {
        public IncidentValidationException(String message) {
            super(message);
        }
    }
}
