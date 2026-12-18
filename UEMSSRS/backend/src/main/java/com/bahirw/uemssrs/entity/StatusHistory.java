package com.bahirw.uemssrs.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "status_history")
public class StatusHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "report_id", nullable = false)
    private Report report;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "officer_id")
    private Officer officer;

    @Column(name = "from_status", length = 50)
    @Enumerated(EnumType.STRING)
    private Report.ReportStatus fromStatus;

    @Column(name = "to_status", nullable = false, length = 50)
    @Enumerated(EnumType.STRING)
    private Report.ReportStatus toStatus;

    @Column(name = "changed_at", nullable = false, updatable = false)
    private LocalDateTime changedAt;

    @Column(length = 1000)
    private String comment;

    public StatusHistory() {}

    @PrePersist
    protected void onCreate() {
        changedAt = LocalDateTime.now();
    }

    public Long getId()                            { return id; }
    public void setId(Long id)                     { this.id = id; }
    public Report getReport()                      { return report; }
    public void setReport(Report r)                { this.report = r; }
    public Officer getOfficer()                    { return officer; }
    public void setOfficer(Officer o)              { this.officer = o; }
    public Report.ReportStatus getFromStatus()     { return fromStatus; }
    public void setFromStatus(Report.ReportStatus s) { this.fromStatus = s; }
    public Report.ReportStatus getToStatus()       { return toStatus; }
    public void setToStatus(Report.ReportStatus s) { this.toStatus = s; }
    public LocalDateTime getChangedAt()            { return changedAt; }
    public String getComment()                     { return comment; }
    public void setComment(String c)               { this.comment = c; }
}
