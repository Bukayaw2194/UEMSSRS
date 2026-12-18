package com.bahirw.uemssrs.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class OfficerReportView {
    private Long id;
    private String caseReference;
    private boolean anonymous;
    private String reporterName;
    private String reporterEmail;
    private String reporterPhone;
    private String categoryCode;
    private String categoryLabel;
    private LocalDate incidentDate;
    private String incidentLocation;
    private String peopleInvolved;
    private String description;
    private String status;
    private Long assignedToId;
    private String assignedToUsername;
    private String assignedToFullName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<CaseNoteView> internalNotes;
    private List<EvidenceFileView> evidenceFiles;
    private List<StatusHistoryView> statusHistory;

    public Long getId()                                   { return id; }
    public void setId(Long id)                            { this.id = id; }
    public String getCaseReference()                      { return caseReference; }
    public void setCaseReference(String c)                { this.caseReference = c; }
    public boolean isAnonymous()                          { return anonymous; }
    public void setAnonymous(boolean a)                   { this.anonymous = a; }
    public String getReporterName()                       { return reporterName; }
    public void setReporterName(String n)                 { this.reporterName = n; }
    public String getReporterEmail()                      { return reporterEmail; }
    public void setReporterEmail(String e)                { this.reporterEmail = e; }
    public String getReporterPhone()                      { return reporterPhone; }
    public void setReporterPhone(String p)                { this.reporterPhone = p; }
    public String getCategoryCode()                       { return categoryCode; }
    public void setCategoryCode(String c)                 { this.categoryCode = c; }
    public String getCategoryLabel()                      { return categoryLabel; }
    public void setCategoryLabel(String c)                { this.categoryLabel = c; }
    public LocalDate getIncidentDate()                    { return incidentDate; }
    public void setIncidentDate(LocalDate d)              { this.incidentDate = d; }
    public String getIncidentLocation()                   { return incidentLocation; }
    public void setIncidentLocation(String l)             { this.incidentLocation = l; }
    public String getPeopleInvolved()                     { return peopleInvolved; }
    public void setPeopleInvolved(String p)               { this.peopleInvolved = p; }
    public String getDescription()                        { return description; }
    public void setDescription(String d)                  { this.description = d; }
    public String getStatus()                             { return status; }
    public void setStatus(String s)                       { this.status = s; }
    public Long getAssignedToId()                         { return assignedToId; }
    public void setAssignedToId(Long id)                  { this.assignedToId = id; }
    public String getAssignedToUsername()                 { return assignedToUsername; }
    public void setAssignedToUsername(String u)           { this.assignedToUsername = u; }
    public String getAssignedToFullName()                 { return assignedToFullName; }
    public void setAssignedToFullName(String n)           { this.assignedToFullName = n; }
    public LocalDateTime getCreatedAt()                   { return createdAt; }
    public void setCreatedAt(LocalDateTime c)             { this.createdAt = c; }
    public LocalDateTime getUpdatedAt()                   { return updatedAt; }
    public void setUpdatedAt(LocalDateTime u)             { this.updatedAt = u; }
    public List<CaseNoteView> getInternalNotes()          { return internalNotes; }
    public void setInternalNotes(List<CaseNoteView> n)    { this.internalNotes = n; }
    public List<EvidenceFileView> getEvidenceFiles()      { return evidenceFiles; }
    public void setEvidenceFiles(List<EvidenceFileView> e){ this.evidenceFiles = e; }
    public List<StatusHistoryView> getStatusHistory()     { return statusHistory; }
    public void setStatusHistory(List<StatusHistoryView> s) { this.statusHistory = s; }

    public static class CaseNoteView {
        private Long id;
        private String officerFullName;
        private String noteText;
        private boolean internal;
        private LocalDateTime createdAt;

        public Long getId()                       { return id; }
        public void setId(Long id)                { this.id = id; }
        public String getOfficerFullName()        { return officerFullName; }
        public void setOfficerFullName(String n)  { this.officerFullName = n; }
        public String getNoteText()               { return noteText; }
        public void setNoteText(String t)         { this.noteText = t; }
        public boolean isInternal()               { return internal; }
        public void setInternal(boolean i)        { this.internal = i; }
        public LocalDateTime getCreatedAt()       { return createdAt; }
        public void setCreatedAt(LocalDateTime c) { this.createdAt = c; }
    }

    public static class EvidenceFileView {
        private Long id;
        private String originalName;
        private String mimeType;
        private long fileSizeBytes;
        private LocalDateTime uploadedAt;

        public Long getId()                       { return id; }
        public void setId(Long id)                { this.id = id; }
        public String getOriginalName()           { return originalName; }
        public void setOriginalName(String n)     { this.originalName = n; }
        public String getMimeType()               { return mimeType; }
        public void setMimeType(String m)         { this.mimeType = m; }
        public long getFileSizeBytes()            { return fileSizeBytes; }
        public void setFileSizeBytes(long s)      { this.fileSizeBytes = s; }
        public LocalDateTime getUploadedAt()      { return uploadedAt; }
        public void setUploadedAt(LocalDateTime u){ this.uploadedAt = u; }
    }

    public static class StatusHistoryView {
        private String fromStatus;
        private String toStatus;
        private String officerFullName;
        private LocalDateTime changedAt;
        private String comment;

        public String getFromStatus()              { return fromStatus; }
        public void setFromStatus(String s)        { this.fromStatus = s; }
        public String getToStatus()                { return toStatus; }
        public void setToStatus(String s)          { this.toStatus = s; }
        public String getOfficerFullName()         { return officerFullName; }
        public void setOfficerFullName(String n)   { this.officerFullName = n; }
        public LocalDateTime getChangedAt()        { return changedAt; }
        public void setChangedAt(LocalDateTime c)  { this.changedAt = c; }
        public String getComment()                 { return comment; }
        public void setComment(String c)           { this.comment = c; }
    }
}
