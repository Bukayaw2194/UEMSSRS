package com.bahirw.uemssrs.dto;

import java.time.LocalDateTime;

public class AuditLogDto {

    private Long id;
    private String actorType;
    private String actorId;
    private String action;
    private String targetType;
    private String targetId;
    private String ipAddress;
    private LocalDateTime occurredAt;
    private String detail;

    public AuditLogDto() {}

    public Long getId()                       { return id; }
    public void setId(Long id)                { this.id = id; }
    public String getActorType()              { return actorType; }
    public void setActorType(String t)        { this.actorType = t; }
    public String getActorId()                { return actorId; }
    public void setActorId(String a)          { this.actorId = a; }
    public String getAction()                 { return action; }
    public void setAction(String a)           { this.action = a; }
    public String getTargetType()             { return targetType; }
    public void setTargetType(String t)       { this.targetType = t; }
    public String getTargetId()               { return targetId; }
    public void setTargetId(String t)         { this.targetId = t; }
    public String getIpAddress()              { return ipAddress; }
    public void setIpAddress(String ip)       { this.ipAddress = ip; }
    public LocalDateTime getOccurredAt()      { return occurredAt; }
    public void setOccurredAt(LocalDateTime o){ this.occurredAt = o; }
    public String getDetail()                 { return detail; }
    public void setDetail(String d)           { this.detail = d; }
}
