package com.bahirw.uemssrs.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class ReportSummary {
    private Long id;
    private String caseReference;
    private boolean anonymous;
    private String categoryLabel;
    private LocalDate incidentDate;
    private String status;
    private String assignedToFullName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Long getId()                           { return id; }
    public void setId(Long id)                    { this.id = id; }
    public String getCaseReference()              { return caseReference; }
    public void setCaseReference(String c)        { this.caseReference = c; }
    public boolean isAnonymous()                  { return anonymous; }
    public void setAnonymous(boolean a)           { this.anonymous = a; }
    public String getCategoryLabel()              { return categoryLabel; }
    public void setCategoryLabel(String c)        { this.categoryLabel = c; }
    public LocalDate getIncidentDate()            { return incidentDate; }
    public void setIncidentDate(LocalDate d)      { this.incidentDate = d; }
    public String getStatus()                     { return status; }
    public void setStatus(String s)               { this.status = s; }
    public String getAssignedToFullName()         { return assignedToFullName; }
    public void setAssignedToFullName(String n)   { this.assignedToFullName = n; }
    public LocalDateTime getCreatedAt()           { return createdAt; }
    public void setCreatedAt(LocalDateTime c)     { this.createdAt = c; }
    public LocalDateTime getUpdatedAt()           { return updatedAt; }
    public void setUpdatedAt(LocalDateTime u)     { this.updatedAt = u; }
}
