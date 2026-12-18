package com.bahirw.uemssrs.entity;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "reports")
public class Report {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "case_reference", nullable = false, unique = true, length = 20)
    private String caseReference;

    @Column(name = "access_code_hash", nullable = false, length = 255)
    private String accessCodeHash;

    @Column(name = "is_anonymous", nullable = false)
    private boolean anonymous = true;

    @Column(name = "reporter_name", length = 255)
    private String reporterName;

    @Column(name = "reporter_email", length = 255)
    private String reporterEmail;

    @Column(name = "reporter_phone", length = 50)
    private String reporterPhone;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(name = "incident_date")
    private LocalDate incidentDate;

    @Column(name = "incident_location", length = 500)
    private String incidentLocation;

    @Column(name = "people_involved", columnDefinition = "TEXT")
    private String peopleInvolved;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, length = 50)
    @Enumerated(EnumType.STRING)
    private ReportStatus status = ReportStatus.SUBMITTED;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to")
    private Officer assignedTo;

    @OneToMany(mappedBy = "report", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<EvidenceFile> evidenceFiles = new ArrayList<>();

    @OneToMany(mappedBy = "report", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<CaseNote> caseNotes = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public Report() {}

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId()                           { return id; }
    public void setId(Long id)                    { this.id = id; }
    public String getCaseReference()              { return caseReference; }
    public void setCaseReference(String r)        { this.caseReference = r; }
    public String getAccessCodeHash()             { return accessCodeHash; }
    public void setAccessCodeHash(String h)       { this.accessCodeHash = h; }
    public boolean isAnonymous()                  { return anonymous; }
    public void setAnonymous(boolean a)           { this.anonymous = a; }
    public String getReporterName()               { return reporterName; }
    public void setReporterName(String n)         { this.reporterName = n; }
    public String getReporterEmail()              { return reporterEmail; }
    public void setReporterEmail(String e)        { this.reporterEmail = e; }
    public String getReporterPhone()              { return reporterPhone; }
    public void setReporterPhone(String p)        { this.reporterPhone = p; }
    public Category getCategory()                 { return category; }
    public void setCategory(Category c)           { this.category = c; }
    public LocalDate getIncidentDate()            { return incidentDate; }
    public void setIncidentDate(LocalDate d)      { this.incidentDate = d; }
    public String getIncidentLocation()           { return incidentLocation; }
    public void setIncidentLocation(String l)     { this.incidentLocation = l; }
    public String getPeopleInvolved()             { return peopleInvolved; }
    public void setPeopleInvolved(String p)       { this.peopleInvolved = p; }
    public String getDescription()                { return description; }
    public void setDescription(String d)          { this.description = d; }
    public ReportStatus getStatus()               { return status; }
    public void setStatus(ReportStatus s)         { this.status = s; }
    public Officer getAssignedTo()                { return assignedTo; }
    public void setAssignedTo(Officer o)          { this.assignedTo = o; }
    public List<EvidenceFile> getEvidenceFiles()  { return evidenceFiles; }
    public void setEvidenceFiles(List<EvidenceFile> e) { this.evidenceFiles = e; }
    public List<CaseNote> getCaseNotes()          { return caseNotes; }
    public void setCaseNotes(List<CaseNote> c)    { this.caseNotes = c; }
    public LocalDateTime getCreatedAt()           { return createdAt; }
    public LocalDateTime getUpdatedAt()           { return updatedAt; }

    public enum ReportStatus {
        SUBMITTED, UNDER_REVIEW, ASSIGNED, INVESTIGATING, RESOLVED, CLOSED
    }
}
