package com.bahirw.uemssrs.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "audit_log")
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "actor_type", nullable = false, length = 20)
    private String actorType;

    @Column(name = "actor_id", length = 255)
    private String actorId;

    @Column(nullable = false, length = 100)
    private String action;

    @Column(name = "target_type", length = 100)
    private String targetType;

    @Column(name = "target_id", length = 255)
    private String targetId;

    @Column(name = "ip_address", length = 45)
    private String ipAddress;

    @Column(name = "user_agent", length = 500)
    private String userAgent;

    @Column(name = "occurred_at", nullable = false, updatable = false)
    private LocalDateTime occurredAt;

    @Column(length = 1000)
    private String detail;

    public AuditLog() {}

    @PrePersist
    protected void onCreate() {
        occurredAt = LocalDateTime.now();
    }

    public Long getId()                     { return id; }
    public void setId(Long id)              { this.id = id; }
    public String getActorType()            { return actorType; }
    public void setActorType(String t)      { this.actorType = t; }
    public String getActorId()              { return actorId; }
    public void setActorId(String a)        { this.actorId = a; }
    public String getAction()               { return action; }
    public void setAction(String a)         { this.action = a; }
    public String getTargetType()           { return targetType; }
    public void setTargetType(String t)     { this.targetType = t; }
    public String getTargetId()             { return targetId; }
    public void setTargetId(String t)       { this.targetId = t; }
    public String getIpAddress()            { return ipAddress; }
    public void setIpAddress(String ip)     { this.ipAddress = ip; }
    public String getUserAgent()            { return userAgent; }
    public void setUserAgent(String ua)     { this.userAgent = ua; }
    public LocalDateTime getOccurredAt()    { return occurredAt; }
    public String getDetail()               { return detail; }
    public void setDetail(String d)         { this.detail = d; }
}
