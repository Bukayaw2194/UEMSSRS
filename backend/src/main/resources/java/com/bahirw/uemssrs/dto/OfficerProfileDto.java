package com.bahirw.uemssrs.dto;

import java.time.LocalDateTime;

public class OfficerProfileDto {

    private Long id;
    private String username;
    private String email;
    private String fullName;
    private String role;
    private boolean active;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public OfficerProfileDto() {}

    public OfficerProfileDto(Long id, String username, String email,
                              String fullName, String role, boolean active,
                              LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id        = id;
        this.username  = username;
        this.email     = email;
        this.fullName  = fullName;
        this.role      = role;
        this.active    = active;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getId()                   { return id; }
    public void setId(Long id)            { this.id = id; }
    public String getUsername()           { return username; }
    public void setUsername(String u)     { this.username = u; }
    public String getEmail()              { return email; }
    public void setEmail(String e)        { this.email = e; }
    public String getFullName()           { return fullName; }
    public void setFullName(String n)     { this.fullName = n; }
    public String getRole()               { return role; }
    public void setRole(String r)         { this.role = r; }
    public boolean isActive()             { return active; }
    public void setActive(boolean a)      { this.active = a; }
    public LocalDateTime getCreatedAt()   { return createdAt; }
    public void setCreatedAt(LocalDateTime c) { this.createdAt = c; }
    public LocalDateTime getUpdatedAt()   { return updatedAt; }
    public void setUpdatedAt(LocalDateTime u) { this.updatedAt = u; }
}
