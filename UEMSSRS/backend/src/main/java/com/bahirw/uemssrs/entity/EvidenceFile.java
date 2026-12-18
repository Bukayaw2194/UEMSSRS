package com.bahirw.uemssrs.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "evidence_files")
public class EvidenceFile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "report_id", nullable = false)
    private Report report;

    @Column(name = "original_name", nullable = false, length = 500)
    private String originalName;

    @Column(name = "stored_name", nullable = false, unique = true, length = 500)
    private String storedName;

    @Column(name = "mime_type", nullable = false, length = 100)
    private String mimeType;

    @Column(name = "file_size_bytes", nullable = false)
    private long fileSizeBytes;

    @Column(name = "uploaded_at", nullable = false, updatable = false)
    private LocalDateTime uploadedAt;

    public EvidenceFile() {}

    @PrePersist
    protected void onCreate() {
        uploadedAt = LocalDateTime.now();
    }

    public Long getId()                   { return id; }
    public void setId(Long id)            { this.id = id; }
    public Report getReport()             { return report; }
    public void setReport(Report r)       { this.report = r; }
    public String getOriginalName()       { return originalName; }
    public void setOriginalName(String n) { this.originalName = n; }
    public String getStoredName()         { return storedName; }
    public void setStoredName(String s)   { this.storedName = s; }
    public String getMimeType()           { return mimeType; }
    public void setMimeType(String m)     { this.mimeType = m; }
    public long getFileSizeBytes()        { return fileSizeBytes; }
    public void setFileSizeBytes(long s)  { this.fileSizeBytes = s; }
    public LocalDateTime getUploadedAt()  { return uploadedAt; }
}
