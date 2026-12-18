package com.bahirw.uemssrs.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "case_notes")
public class CaseNote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "report_id", nullable = false)
    private Report report;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "officer_id")
    private Officer officer;

    @Column(name = "note_text", nullable = false, columnDefinition = "TEXT")
    private String noteText;

    @Column(name = "is_internal", nullable = false)
    private boolean internal = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public CaseNote() {}

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId()                    { return id; }
    public void setId(Long id)             { this.id = id; }
    public Report getReport()              { return report; }
    public void setReport(Report r)        { this.report = r; }
    public Officer getOfficer()            { return officer; }
    public void setOfficer(Officer o)      { this.officer = o; }
    public String getNoteText()            { return noteText; }
    public void setNoteText(String t)      { this.noteText = t; }
    public boolean isInternal()            { return internal; }
    public void setInternal(boolean i)     { this.internal = i; }
    public LocalDateTime getCreatedAt()    { return createdAt; }
}
