package com.bahirw.uemssrs.entity;

import jakarta.persistence.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Objects;

@Entity
@Table(name = "officers")
public class Officer implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String username;

    @Column(nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @Column(name = "full_name", nullable = false, length = 255)
    private String fullName;

    @Column(nullable = false, length = 50)
    @Enumerated(EnumType.STRING)
    private OfficerRole role;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public Officer() {}

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // ---- UserDetails impl ----

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() { return passwordHash; }

    @Override
    public boolean isAccountNonExpired()     { return true; }
    @Override
    public boolean isAccountNonLocked()      { return true; }
    @Override
    public boolean isCredentialsNonExpired() { return true; }
    @Override
    public boolean isEnabled()               { return active; }

    // ---- Getters & Setters ----

    public Long getId()                   { return id; }
    public void setId(Long id)            { this.id = id; }
    public String getUsername()           { return username; }
    public void setUsername(String u)     { this.username = u; }
    public String getEmail()              { return email; }
    public void setEmail(String e)        { this.email = e; }
    public String getPasswordHash()       { return passwordHash; }
    public void setPasswordHash(String p) { this.passwordHash = p; }
    public String getFullName()           { return fullName; }
    public void setFullName(String n)     { this.fullName = n; }
    public OfficerRole getRole()          { return role; }
    public void setRole(OfficerRole r)    { this.role = r; }
    public boolean isActive()             { return active; }
    public void setActive(boolean a)      { this.active = a; }
    public LocalDateTime getCreatedAt()   { return createdAt; }
    public LocalDateTime getUpdatedAt()   { return updatedAt; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Officer that)) return false;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() { return Objects.hash(id); }

    public enum OfficerRole {
        REPORTER,
        INTAKE_OFFICER,
        CASE_MANAGER,
        INVESTIGATOR,
        DECISION_AUTHORITY,
        SYSTEM_ADMINISTRATOR,
        AUDITOR,
        // Legacy roles kept for backward compatibility during migration
        OFFICER,
        SENIOR_OFFICER,
        ADMIN
    }
}
