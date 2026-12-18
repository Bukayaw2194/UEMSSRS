package com.bahirw.uemssrs.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "categories")
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String code;

    @Column(nullable = false, length = 255)
    private String label;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    public Category() {}

    public Long getId()              { return id; }
    public void setId(Long id)       { this.id = id; }
    public String getCode()          { return code; }
    public void setCode(String c)    { this.code = c; }
    public String getLabel()         { return label; }
    public void setLabel(String l)   { this.label = l; }
    public String getDescription()   { return description; }
    public void setDescription(String d) { this.description = d; }
    public boolean isActive()        { return active; }
    public void setActive(boolean a) { this.active = a; }
}
