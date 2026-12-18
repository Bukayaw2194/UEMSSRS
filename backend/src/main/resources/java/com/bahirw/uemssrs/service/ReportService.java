package com.bahirw.uemssrs.service;

import com.bahirw.uemssrs.dto.*;
import com.bahirw.uemssrs.entity.*;
import com.bahirw.uemssrs.exception.ResourceNotFoundException;
import com.bahirw.uemssrs.repository.*;
import com.bahirw.uemssrs.util.CaseReferenceGenerator;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ReportService {

    private static final Logger log = LoggerFactory.getLogger(ReportService.class);

    private final ReportRepository reportRepository;
    private final CategoryRepository categoryRepository;
    private final OfficerRepository officerRepository;
    private final EvidenceFileRepository evidenceFileRepository;
    private final CaseNoteRepository caseNoteRepository;
    private final StatusHistoryRepository statusHistoryRepository;
    private final CaseReferenceGenerator referenceGenerator;
    private final PasswordEncoder passwordEncoder;
    private final FileStorageService fileStorageService;
    private final AuditService auditService;

    public ReportService(ReportRepository reportRepository,
                         CategoryRepository categoryRepository,
                         OfficerRepository officerRepository,
                         EvidenceFileRepository evidenceFileRepository,
                         CaseNoteRepository caseNoteRepository,
                         StatusHistoryRepository statusHistoryRepository,
                         CaseReferenceGenerator referenceGenerator,
                         PasswordEncoder passwordEncoder,
                         FileStorageService fileStorageService,
                         AuditService auditService) {
        this.reportRepository = reportRepository;
        this.categoryRepository = categoryRepository;
        this.officerRepository = officerRepository;
        this.evidenceFileRepository = evidenceFileRepository;
        this.caseNoteRepository = caseNoteRepository;
        this.statusHistoryRepository = statusHistoryRepository;
        this.referenceGenerator = referenceGenerator;
        this.passwordEncoder = passwordEncoder;
        this.fileStorageService = fileStorageService;
        this.auditService = auditService;
    }

    // ── Public: submit a new report ──────────────────────────────────────────

    @Transactional
    public SubmitReportResponse submitReport(SubmitReportRequest req,
                                             List<MultipartFile> files,
                                             HttpServletRequest httpRequest) {
        Category category = categoryRepository.findById(req.getCategoryId())
                .filter(Category::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Selected category not found or is inactive."));

        String caseRef = generateUniqueCaseRef();
        String plainAccessCode = referenceGenerator.generateAccessCode();

        Report report = new Report();
        report.setCaseReference(caseRef);
        report.setAccessCodeHash(passwordEncoder.encode(plainAccessCode));
        report.setAnonymous(Boolean.TRUE.equals(req.getAnonymous()));
        report.setCategory(category);
        report.setIncidentDate(req.getIncidentDate());
        report.setIncidentLocation(sanitize(req.getIncidentLocation()));
        report.setPeopleInvolved(sanitize(req.getPeopleInvolved()));
        report.setDescription(req.getDescription());
        report.setStatus(Report.ReportStatus.SUBMITTED);

        if (!Boolean.TRUE.equals(req.getAnonymous())) {
            report.setReporterName(sanitize(req.getReporterName()));
            report.setReporterEmail(sanitize(req.getReporterEmail()));
            report.setReporterPhone(sanitize(req.getReporterPhone()));
        }

        reportRepository.save(report);

        // Record initial status history entry
        statusHistoryRepository.save(buildStatusHistory(report, null, Report.ReportStatus.SUBMITTED, null, "Report submitted."));

        // Persist evidence files
        if (files != null) {
            for (MultipartFile file : files) {
                if (file != null && !file.isEmpty()) {
                    storeEvidenceFile(file, report);
                }
            }
        }

        auditService.log(AuditService.ACTOR_REPORTER, caseRef,
                AuditService.ACTION_SUBMIT_REPORT, "REPORT", caseRef,
                httpRequest, "anonymous=" + req.getAnonymous() + " category=" + category.getCode());

        log.info("Report submitted: caseRef={}, category={}, anonymous={}", caseRef, category.getCode(), req.getAnonymous());

        return new SubmitReportResponse(caseRef, plainAccessCode,
                "Your report has been submitted successfully. Save your case reference and access code — they will not be shown again.");
    }

    // ── Public: reporter follow-up ───────────────────────────────────────────

    @Transactional(readOnly = true)
    public ReportStatusView followUp(ReporterFollowUpRequest req, HttpServletRequest httpRequest) {
        Report report = reportRepository.findByCaseReference(req.getCaseReference()).orElse(null);

        if (report == null || !passwordEncoder.matches(req.getAccessCode(), report.getAccessCodeHash())) {
            auditService.log(AuditService.ACTOR_REPORTER, req.getCaseReference(),
                    "FOLLOW_UP_FAILED", "REPORT", req.getCaseReference(),
                    httpRequest, "Invalid credentials");
            throw new ResourceNotFoundException("No report found with the provided reference and access code.");
        }

        auditService.log(AuditService.ACTOR_REPORTER, req.getCaseReference(),
                AuditService.ACTION_FOLLOW_UP, "REPORT", report.getCaseReference(),
                httpRequest, null);

        return mapToStatusView(report);
    }

    // ── Officer: list reports ────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public Page<ReportSummary> listReports(String status, Long categoryId, Long assignedToId,
                                           int page, int size,
                                           HttpServletRequest httpRequest,
                                           String officerUsername) {
        Report.ReportStatus statusEnum = parseStatus(status);
        Pageable pageable = PageRequest.of(page, Math.min(size, 100), Sort.by("createdAt").descending());
        return reportRepository.findAllFiltered(statusEnum, categoryId, assignedToId, pageable)
                .map(this::mapToSummary);
    }

    // ── Officer: get single report ────────────────────────────────────────────

    @Transactional(readOnly = true)
    public OfficerReportView getReport(String caseReference,
                                       HttpServletRequest httpRequest,
                                       String officerUsername) {
        Report report = findReportOrThrow(caseReference);

        auditService.log(AuditService.ACTOR_OFFICER, officerUsername,
                AuditService.ACTION_VIEW_REPORT, "REPORT", caseReference,
                httpRequest, null);

        return mapToOfficerView(report);
    }

    // ── Officer: update report status / assignment ────────────────────────────

    @Transactional
    public OfficerReportView updateReport(String caseReference, UpdateReportRequest req,
                                          HttpServletRequest httpRequest, String officerUsername) {
        Report report = findReportOrThrow(caseReference);
        Officer officer = findOfficerOrThrow(officerUsername);

        Report.ReportStatus newStatus = parseStatusStrict(req.getStatus());
        Report.ReportStatus oldStatus = report.getStatus();

        report.setStatus(newStatus);

        if (req.getAssignedToId() != null) {
            Officer assignee = officerRepository.findById(req.getAssignedToId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assigned officer not found."));
            report.setAssignedTo(assignee);

            auditService.log(AuditService.ACTOR_OFFICER, officerUsername,
                    AuditService.ACTION_ASSIGN_CASE, "REPORT", caseReference,
                    httpRequest, "assignedTo=" + assignee.getUsername());
        }

        reportRepository.save(report);
        statusHistoryRepository.save(buildStatusHistory(report, officer, oldStatus, newStatus, req.getComment()));

        auditService.log(AuditService.ACTOR_OFFICER, officerUsername,
                AuditService.ACTION_UPDATE_STATUS, "REPORT", caseReference,
                httpRequest, "from=" + oldStatus + " to=" + newStatus);

        return mapToOfficerView(report);
    }

    // ── Officer: add case note ────────────────────────────────────────────────

    @Transactional
    public void addNote(String caseReference, AddNoteRequest req,
                        HttpServletRequest httpRequest, String officerUsername) {
        Report report = findReportOrThrow(caseReference);
        Officer officer = findOfficerOrThrow(officerUsername);

        CaseNote note = new CaseNote();
        note.setReport(report);
        note.setOfficer(officer);
        note.setNoteText(req.getNoteText());
        note.setInternal(req.isInternal());
        caseNoteRepository.save(note);

        auditService.log(AuditService.ACTOR_OFFICER, officerUsername,
                AuditService.ACTION_ADD_NOTE, "REPORT", caseReference,
                httpRequest, "internal=" + req.isInternal());
    }

    // ── Officer: dashboard stats ──────────────────────────────────────────────

    @Transactional(readOnly = true)
    public DashboardStats getDashboardStats() {
        DashboardStats stats = new DashboardStats();
        stats.setTotalReports(reportRepository.count());
        stats.setSubmitted(reportRepository.countByStatus(Report.ReportStatus.SUBMITTED));
        stats.setUnderReview(reportRepository.countByStatus(Report.ReportStatus.UNDER_REVIEW));
        stats.setAssigned(reportRepository.countByStatus(Report.ReportStatus.ASSIGNED));
        stats.setInvestigating(reportRepository.countByStatus(Report.ReportStatus.INVESTIGATING));
        stats.setResolved(reportRepository.countByStatus(Report.ReportStatus.RESOLVED));
        stats.setClosed(reportRepository.countByStatus(Report.ReportStatus.CLOSED));
        stats.setUnassigned(reportRepository.countUnassigned(
                List.of(Report.ReportStatus.RESOLVED, Report.ReportStatus.CLOSED)));

        // Build byCategory map sorted descending by count
        Map<String, Long> byCategory = new LinkedHashMap<>();
        reportRepository.countByCategory().stream()
                .sorted((a, b) -> Long.compare((Long) b[1], (Long) a[1]))
                .forEach(row -> {
                    Category cat = (Category) row[0];
                    byCategory.put(cat.getLabel(), (Long) row[1]);
                });
        stats.setByCategory(byCategory);

        return stats;
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private String generateUniqueCaseRef() {
        for (int i = 0; i < 15; i++) {
            String ref = referenceGenerator.generate();
            if (reportRepository.findByCaseReference(ref).isEmpty()) {
                return ref;
            }
        }
        throw new IllegalStateException("Failed to generate a unique case reference after 15 attempts.");
    }

    private void storeEvidenceFile(MultipartFile file, Report report) {
        String storedName = fileStorageService.store(file);
        EvidenceFile ef = new EvidenceFile();
        ef.setReport(report);
        ef.setOriginalName(file.getOriginalFilename());
        ef.setStoredName(storedName);
        ef.setMimeType(file.getContentType());
        ef.setFileSizeBytes(file.getSize());
        evidenceFileRepository.save(ef);
    }

    private StatusHistory buildStatusHistory(Report report, Officer officer,
                                             Report.ReportStatus from,
                                             Report.ReportStatus to,
                                             String comment) {
        StatusHistory sh = new StatusHistory();
        sh.setReport(report);
        sh.setOfficer(officer);
        sh.setFromStatus(from);
        sh.setToStatus(to != null ? to : Report.ReportStatus.SUBMITTED);
        sh.setComment(comment);
        return sh;
    }

    private Report findReportOrThrow(String caseReference) {
        return reportRepository.findByCaseReference(caseReference)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found: " + caseReference));
    }

    private Officer findOfficerOrThrow(String username) {
        return officerRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Officer not found: " + username));
    }

    private Report.ReportStatus parseStatus(String status) {
        if (status == null || status.isBlank()) return null;
        try {
            return Report.ReportStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    private Report.ReportStatus parseStatusStrict(String status) {
        try {
            return Report.ReportStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid status value: " + status);
        }
    }

    // ── Mappers ───────────────────────────────────────────────────────────────

    private ReportSummary mapToSummary(Report r) {
        ReportSummary s = new ReportSummary();
        s.setId(r.getId());
        s.setCaseReference(r.getCaseReference());
        s.setAnonymous(r.isAnonymous());
        s.setCategoryLabel(r.getCategory().getLabel());
        s.setIncidentDate(r.getIncidentDate());
        s.setStatus(r.getStatus().name());
        if (r.getAssignedTo() != null) s.setAssignedToFullName(r.getAssignedTo().getFullName());
        s.setCreatedAt(r.getCreatedAt());
        s.setUpdatedAt(r.getUpdatedAt());
        return s;
    }

    private OfficerReportView mapToOfficerView(Report r) {
        OfficerReportView v = new OfficerReportView();
        v.setId(r.getId());
        v.setCaseReference(r.getCaseReference());
        v.setAnonymous(r.isAnonymous());
        v.setReporterName(r.getReporterName());
        v.setReporterEmail(r.getReporterEmail());
        v.setReporterPhone(r.getReporterPhone());
        v.setCategoryCode(r.getCategory().getCode());
        v.setCategoryLabel(r.getCategory().getLabel());
        v.setIncidentDate(r.getIncidentDate());
        v.setIncidentLocation(r.getIncidentLocation());
        v.setPeopleInvolved(r.getPeopleInvolved());
        v.setDescription(r.getDescription());
        v.setStatus(r.getStatus().name());
        if (r.getAssignedTo() != null) {
            v.setAssignedToId(r.getAssignedTo().getId());
            v.setAssignedToUsername(r.getAssignedTo().getUsername());
            v.setAssignedToFullName(r.getAssignedTo().getFullName());
        }
        v.setCreatedAt(r.getCreatedAt());
        v.setUpdatedAt(r.getUpdatedAt());

        v.setInternalNotes(caseNoteRepository.findByReportIdOrderByCreatedAtDesc(r.getId())
                .stream().map(n -> {
                    OfficerReportView.CaseNoteView nv = new OfficerReportView.CaseNoteView();
                    nv.setId(n.getId());
                    nv.setOfficerFullName(n.getOfficer() != null ? n.getOfficer().getFullName() : "Reporter");
                    nv.setNoteText(n.getNoteText());
                    nv.setInternal(n.isInternal());
                    nv.setCreatedAt(n.getCreatedAt());
                    return nv;
                }).collect(Collectors.toList()));

        v.setEvidenceFiles(evidenceFileRepository.findByReportId(r.getId())
                .stream().map(e -> {
                    OfficerReportView.EvidenceFileView ev = new OfficerReportView.EvidenceFileView();
                    ev.setId(e.getId());
                    ev.setOriginalName(e.getOriginalName());
                    ev.setMimeType(e.getMimeType());
                    ev.setFileSizeBytes(e.getFileSizeBytes());
                    ev.setUploadedAt(e.getUploadedAt());
                    return ev;
                }).collect(Collectors.toList()));

        v.setStatusHistory(statusHistoryRepository.findByReportIdOrderByChangedAtDesc(r.getId())
                .stream().map(sh -> {
                    OfficerReportView.StatusHistoryView hv = new OfficerReportView.StatusHistoryView();
                    hv.setFromStatus(sh.getFromStatus() != null ? sh.getFromStatus().name() : null);
                    hv.setToStatus(sh.getToStatus().name());
                    hv.setOfficerFullName(sh.getOfficer() != null ? sh.getOfficer().getFullName() : "System");
                    hv.setChangedAt(sh.getChangedAt());
                    hv.setComment(sh.getComment());
                    return hv;
                }).collect(Collectors.toList()));

        return v;
    }

    private ReportStatusView mapToStatusView(Report r) {
        ReportStatusView v = new ReportStatusView();
        v.setCaseReference(r.getCaseReference());
        v.setCategoryLabel(r.getCategory().getLabel());
        v.setStatus(r.getStatus().name());
        v.setStatusDisplayName(displayName(r.getStatus()));
        v.setSubmittedAt(r.getCreatedAt());
        v.setLastUpdated(r.getUpdatedAt());
        v.setHasAttachments(!evidenceFileRepository.findByReportId(r.getId()).isEmpty());

        v.setUpdates(statusHistoryRepository.findByReportIdOrderByChangedAtDesc(r.getId())
                .stream().map(sh -> {
                    ReportStatusView.StatusUpdateView uv = new ReportStatusView.StatusUpdateView();
                    uv.setStatus(sh.getToStatus().name());
                    uv.setDisplayName(displayName(sh.getToStatus()));
                    uv.setChangedAt(sh.getChangedAt());
                    uv.setMessage(sh.getComment());
                    return uv;
                }).collect(Collectors.toList()));

        return v;
    }

    private String displayName(Report.ReportStatus status) {
        return switch (status) {
            case SUBMITTED     -> "Submitted – awaiting review";
            case UNDER_REVIEW  -> "Under review";
            case ASSIGNED      -> "Assigned to an officer";
            case INVESTIGATING -> "Under investigation";
            case RESOLVED      -> "Resolved";
            case CLOSED        -> "Closed";
        };
    }

    private String sanitize(String input) {
        return input == null ? null : input.strip();
    }
}
