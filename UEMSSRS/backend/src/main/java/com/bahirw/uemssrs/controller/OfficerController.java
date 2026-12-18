package com.bahirw.uemssrs.controller;

import com.bahirw.uemssrs.dto.*;
import com.bahirw.uemssrs.entity.AuditLog;
import com.bahirw.uemssrs.entity.EvidenceFile;
import com.bahirw.uemssrs.entity.Officer;
import com.bahirw.uemssrs.exception.ResourceNotFoundException;
import com.bahirw.uemssrs.repository.AuditLogRepository;
import com.bahirw.uemssrs.repository.EvidenceFileRepository;
import com.bahirw.uemssrs.repository.OfficerRepository;
import com.bahirw.uemssrs.service.AuditService;
import com.bahirw.uemssrs.service.FileStorageService;
import com.bahirw.uemssrs.service.ReportService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.*;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Path;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/officer")
public class OfficerController {

    private final ReportService reportService;
    private final FileStorageService fileStorageService;
    private final EvidenceFileRepository evidenceFileRepository;
    private final OfficerRepository officerRepository;
    private final AuditService auditService;
    private final AuditLogRepository auditLogRepository;
    private final PasswordEncoder passwordEncoder;

    public OfficerController(ReportService reportService,
                              FileStorageService fileStorageService,
                              EvidenceFileRepository evidenceFileRepository,
                              OfficerRepository officerRepository,
                              AuditService auditService,
                              AuditLogRepository auditLogRepository,
                              PasswordEncoder passwordEncoder) {
        this.reportService = reportService;
        this.fileStorageService = fileStorageService;
        this.evidenceFileRepository = evidenceFileRepository;
        this.officerRepository = officerRepository;
        this.auditService = auditService;
        this.auditLogRepository = auditLogRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ── Dashboard ──────────────────────────────────────────────────────────────

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStats> getDashboard() {
        return ResponseEntity.ok(reportService.getDashboardStats());
    }

    // ── Reports ────────────────────────────────────────────────────────────────

    @GetMapping("/reports")
    public ResponseEntity<Page<ReportSummary>> listReports(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long assignedToId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal UserDetails principal,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(reportService.listReports(
                status, categoryId, assignedToId, page, size, httpRequest, principal.getUsername()));
    }

    @GetMapping("/reports/{caseReference}")
    public ResponseEntity<OfficerReportView> getReport(
            @PathVariable String caseReference,
            @AuthenticationPrincipal UserDetails principal,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(reportService.getReport(caseReference, httpRequest, principal.getUsername()));
    }

    @PatchMapping("/reports/{caseReference}")
    public ResponseEntity<OfficerReportView> updateReport(
            @PathVariable String caseReference,
            @Valid @RequestBody UpdateReportRequest req,
            @AuthenticationPrincipal UserDetails principal,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(reportService.updateReport(caseReference, req, httpRequest, principal.getUsername()));
    }

    @PostMapping("/reports/{caseReference}/notes")
    public ResponseEntity<Void> addNote(
            @PathVariable String caseReference,
            @Valid @RequestBody AddNoteRequest req,
            @AuthenticationPrincipal UserDetails principal,
            HttpServletRequest httpRequest) {
        reportService.addNote(caseReference, req, httpRequest, principal.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    // ── Officers list ──────────────────────────────────────────────────────────

    @GetMapping("/officers")
    public ResponseEntity<List<OfficerSummary>> listOfficers() {
        List<OfficerSummary> officers = officerRepository.findAll()
                .stream()
                .filter(Officer::isActive)
                .map(o -> new OfficerSummary(o.getId(), o.getUsername(), o.getFullName(), o.getRole().name()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(officers);
    }

    // ── Admin: full user management ────────────────────────────────────────────

    @GetMapping("/admin/users")
    public ResponseEntity<List<AdminUserDto>> listAllUsers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String role) {
        List<AdminUserDto> users = officerRepository.findAll()
                .stream()
                .filter(o -> {
                    boolean matchSearch = (search == null || search.isBlank()) ||
                            o.getFullName().toLowerCase().contains(search.toLowerCase()) ||
                            o.getUsername().toLowerCase().contains(search.toLowerCase()) ||
                            o.getEmail().toLowerCase().contains(search.toLowerCase());
                    boolean matchRole = (role == null || role.isBlank()) ||
                            o.getRole().name().equals(role);
                    return matchSearch && matchRole;
                })
                .map(this::toAdminUserDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @GetMapping("/admin/users/{id}")
    public ResponseEntity<AdminUserDto> getUser(@PathVariable Long id) {
        Officer o = officerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return ResponseEntity.ok(toAdminUserDto(o));
    }

    @PatchMapping("/admin/users/{id}")
    public ResponseEntity<AdminUserDto> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody AdminUpdateUserRequest req,
            @AuthenticationPrincipal UserDetails principal,
            HttpServletRequest httpRequest) {

        Officer officer = officerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        if (!officer.getEmail().equalsIgnoreCase(req.getEmail())) {
            if (officerRepository.existsByEmail(req.getEmail())) {
                throw new IllegalArgumentException("Email address is already in use.");
            }
        }

        officer.setFullName(req.getFullName().strip());
        officer.setEmail(req.getEmail().strip().toLowerCase());
        if (req.getRole() != null && !req.getRole().isBlank()) {
            officer.setRole(Officer.OfficerRole.valueOf(req.getRole()));
        }
        if (req.getActive() != null) {
            officer.setActive(req.getActive());
        }
        officerRepository.save(officer);

        auditService.log(AuditService.ACTOR_OFFICER, principal.getUsername(),
                "ADMIN_UPDATE_USER", "OFFICER", officer.getUsername(),
                httpRequest, "role=" + officer.getRole().name() + " active=" + officer.isActive());

        return ResponseEntity.ok(toAdminUserDto(officer));
    }

    @PostMapping("/admin/users")
    public ResponseEntity<AdminUserDto> createUser(
            @Valid @RequestBody AdminCreateUserRequest req,
            @AuthenticationPrincipal UserDetails principal,
            HttpServletRequest httpRequest) {

        if (officerRepository.existsByUsername(req.getUsername())) {
            throw new IllegalArgumentException("Username already exists.");
        }
        if (officerRepository.existsByEmail(req.getEmail())) {
            throw new IllegalArgumentException("Email address is already in use.");
        }

        Officer officer = new Officer();
        officer.setUsername(req.getUsername().strip().toLowerCase());
        officer.setEmail(req.getEmail().strip().toLowerCase());
        officer.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        officer.setFullName(req.getFullName().strip());
        officer.setRole(Officer.OfficerRole.valueOf(req.getRole()));
        officer.setActive(true);
        officerRepository.save(officer);

        auditService.log(AuditService.ACTOR_OFFICER, principal.getUsername(),
                "ADMIN_CREATE_USER", "OFFICER", officer.getUsername(),
                httpRequest, "role=" + officer.getRole().name());

        return ResponseEntity.status(HttpStatus.CREATED).body(toAdminUserDto(officer));
    }

    // ── Evidence download ──────────────────────────────────────────────────────

    @GetMapping("/evidence/{evidenceId}/download")
    public ResponseEntity<Resource> downloadEvidence(
            @PathVariable Long evidenceId,
            @AuthenticationPrincipal UserDetails principal,
            HttpServletRequest httpRequest) throws Exception {

        EvidenceFile ef = evidenceFileRepository.findById(evidenceId)
                .orElseThrow(() -> new ResourceNotFoundException("Evidence file not found."));

        auditService.log(AuditService.ACTOR_OFFICER, principal.getUsername(),
                AuditService.ACTION_DOWNLOAD_EVIDENCE, "EVIDENCE", String.valueOf(evidenceId),
                httpRequest, "caseRef=" + ef.getReport().getCaseReference());

        Path filePath = fileStorageService.resolveStoredFile(ef.getStoredName());
        Resource resource = new UrlResource(filePath.toUri());

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(ef.getMimeType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + sanitizeFilename(ef.getOriginalName()) + "\"")
                .body(resource);
    }

    // ── My profile ─────────────────────────────────────────────────────────────

    @GetMapping("/me")
    public ResponseEntity<OfficerProfileDto> getMyProfile(
            @AuthenticationPrincipal UserDetails principal) {
        Officer officer = officerRepository.findByUsername(principal.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("Officer not found."));
        return ResponseEntity.ok(toProfileDto(officer));
    }

    @PatchMapping("/me")
    public ResponseEntity<OfficerProfileDto> updateMyProfile(
            @Valid @RequestBody UpdateProfileRequest req,
            @AuthenticationPrincipal UserDetails principal,
            HttpServletRequest httpRequest) {

        Officer officer = officerRepository.findByUsername(principal.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("Officer not found."));

        // Email uniqueness check (allow keeping same email)
        if (!officer.getEmail().equalsIgnoreCase(req.getEmail())) {
            if (officerRepository.existsByEmail(req.getEmail())) {
                throw new IllegalArgumentException("Email address is already in use.");
            }
        }

        officer.setFullName(req.getFullName().strip());
        officer.setEmail(req.getEmail().strip().toLowerCase());
        officerRepository.save(officer);

        auditService.log(AuditService.ACTOR_OFFICER, officer.getUsername(),
                "UPDATE_PROFILE", "OFFICER", officer.getUsername(),
                httpRequest, null);

        return ResponseEntity.ok(toProfileDto(officer));
    }

    @PostMapping("/me/password")
    public ResponseEntity<Void> changeMyPassword(
            @Valid @RequestBody ChangePasswordRequest req,
            @AuthenticationPrincipal UserDetails principal,
            HttpServletRequest httpRequest) {

        Officer officer = officerRepository.findByUsername(principal.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("Officer not found."));

        if (!passwordEncoder.matches(req.getCurrentPassword(), officer.getPasswordHash())) {
            throw new BadCredentialsException("Current password is incorrect.");
        }

        if (!req.getNewPassword().equals(req.getConfirmPassword())) {
            throw new IllegalArgumentException("New password and confirmation do not match.");
        }

        if (req.getNewPassword().length() < 8) {
            throw new IllegalArgumentException("New password must be at least 8 characters.");
        }

        officer.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        officerRepository.save(officer);

        auditService.log(AuditService.ACTOR_OFFICER, officer.getUsername(),
                "CHANGE_PASSWORD", "OFFICER", officer.getUsername(),
                httpRequest, null);

        return ResponseEntity.noContent().build();
    }

    // ── Audit log ──────────────────────────────────────────────────────────────

    @GetMapping("/audit")
    public ResponseEntity<Page<AuditLogDto>> getAuditLog(
            @RequestParam(required = false) String actorId,
            @RequestParam(required = false) String action,
            @RequestParam(required = false) String targetId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {

        // Sanitise empty strings to null so the JPQL IS NULL check works
        String aId = (actorId  != null && !actorId.isBlank())  ? actorId.strip()  : null;
        String act  = (action   != null && !action.isBlank())   ? action.strip()   : null;
        String tId  = (targetId != null && !targetId.isBlank()) ? targetId.strip() : null;

        Page<AuditLogDto> result = auditLogRepository
                .findFiltered(aId, act, tId, PageRequest.of(page, Math.min(size, 100)))
                .map(this::toAuditDto);

        return ResponseEntity.ok(result);
    }

    // ── Helpers ────────────────────────────────────────────────────────────────

    private OfficerProfileDto toProfileDto(Officer o) {
        return new OfficerProfileDto(
                o.getId(), o.getUsername(), o.getEmail(),
                o.getFullName(), o.getRole().name(), o.isActive(),
                o.getCreatedAt(), o.getUpdatedAt());
    }

    private AdminUserDto toAdminUserDto(Officer o) {
        return new AdminUserDto(
                o.getId(), o.getUsername(), o.getEmail(),
                o.getFullName(), o.getRole().name(), o.isActive(),
                o.getCreatedAt(), o.getUpdatedAt());
    }

    private AuditLogDto toAuditDto(AuditLog a) {
        AuditLogDto dto = new AuditLogDto();
        dto.setId(a.getId());
        dto.setActorType(a.getActorType());
        dto.setActorId(a.getActorId());
        dto.setAction(a.getAction());
        dto.setTargetType(a.getTargetType());
        dto.setTargetId(a.getTargetId());
        dto.setIpAddress(a.getIpAddress());
        dto.setOccurredAt(a.getOccurredAt());
        dto.setDetail(a.getDetail());
        return dto;
    }

    private String sanitizeFilename(String name) {
        if (name == null) return "evidence";
        return name.replaceAll("[^a-zA-Z0-9._\\- ]", "_");
    }

    // ── Inner DTO ──────────────────────────────────────────────────────────────

    public record OfficerSummary(Long id, String username, String fullName, String role) {}

    public record AdminUserDto(Long id, String username, String email, String fullName,
                               String role, boolean active,
                               java.time.LocalDateTime createdAt, java.time.LocalDateTime updatedAt) {}

    public static class AdminUpdateUserRequest {
        @jakarta.validation.constraints.NotBlank(message = "Full name is required.")
        private String fullName;
        @jakarta.validation.constraints.NotBlank(message = "Email is required.")
        @jakarta.validation.constraints.Email(message = "Invalid email.")
        private String email;
        private String role;
        private Boolean active;
        public String getFullName()      { return fullName; }
        public void setFullName(String n){ this.fullName = n; }
        public String getEmail()         { return email; }
        public void setEmail(String e)   { this.email = e; }
        public String getRole()          { return role; }
        public void setRole(String r)    { this.role = r; }
        public Boolean getActive()       { return active; }
        public void setActive(Boolean a) { this.active = a; }
    }

    public static class AdminCreateUserRequest {
        @jakarta.validation.constraints.NotBlank(message = "Username is required.")
        private String username;
        @jakarta.validation.constraints.NotBlank(message = "Full name is required.")
        private String fullName;
        @jakarta.validation.constraints.NotBlank(message = "Email is required.")
        @jakarta.validation.constraints.Email(message = "Invalid email.")
        private String email;
        @jakarta.validation.constraints.NotBlank(message = "Password is required.")
        @jakarta.validation.constraints.Size(min = 8, message = "Password must be at least 8 characters.")
        private String password;
        @jakarta.validation.constraints.NotBlank(message = "Role is required.")
        private String role;
        public String getUsername()      { return username; }
        public void setUsername(String u){ this.username = u; }
        public String getFullName()      { return fullName; }
        public void setFullName(String n){ this.fullName = n; }
        public String getEmail()         { return email; }
        public void setEmail(String e)   { this.email = e; }
        public String getPassword()      { return password; }
        public void setPassword(String p){ this.password = p; }
        public String getRole()          { return role; }
        public void setRole(String r)    { this.role = r; }
    }
}
