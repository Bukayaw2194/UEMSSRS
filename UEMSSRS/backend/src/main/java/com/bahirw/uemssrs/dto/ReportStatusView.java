package com.bahirw.uemssrs.dto;

import java.time.LocalDateTime;
import java.util.List;

public class ReportStatusView {
    private String caseReference;
    private String categoryLabel;
    private String status;
    private String statusDisplayName;
    private LocalDateTime submittedAt;
    private LocalDateTime lastUpdated;
    private List<StatusUpdateView> updates;
    private boolean hasAttachments;
    private String additionalInfo;

    public String getCaseReference()                        { return caseReference; }
    public void setCaseReference(String c)                  { this.caseReference = c; }
    public String getCategoryLabel()                        { return categoryLabel; }
    public void setCategoryLabel(String c)                  { this.categoryLabel = c; }
    public String getStatus()                               { return status; }
    public void setStatus(String s)                         { this.status = s; }
    public String getStatusDisplayName()                    { return statusDisplayName; }
    public void setStatusDisplayName(String s)              { this.statusDisplayName = s; }
    public LocalDateTime getSubmittedAt()                   { return submittedAt; }
    public void setSubmittedAt(LocalDateTime s)             { this.submittedAt = s; }
    public LocalDateTime getLastUpdated()                   { return lastUpdated; }
    public void setLastUpdated(LocalDateTime l)             { this.lastUpdated = l; }
    public List<StatusUpdateView> getUpdates()              { return updates; }
    public void setUpdates(List<StatusUpdateView> u)        { this.updates = u; }
    public boolean isHasAttachments()                       { return hasAttachments; }
    public void setHasAttachments(boolean h)                { this.hasAttachments = h; }
    public String getAdditionalInfo()                       { return additionalInfo; }
    public void setAdditionalInfo(String a)                 { this.additionalInfo = a; }

    public static class StatusUpdateView {
        private String status;
        private String displayName;
        private LocalDateTime changedAt;
        private String message;

        public String getStatus()               { return status; }
        public void setStatus(String s)         { this.status = s; }
        public String getDisplayName()          { return displayName; }
        public void setDisplayName(String d)    { this.displayName = d; }
        public LocalDateTime getChangedAt()     { return changedAt; }
        public void setChangedAt(LocalDateTime c) { this.changedAt = c; }
        public String getMessage()              { return message; }
        public void setMessage(String m)        { this.message = m; }
    }
}
