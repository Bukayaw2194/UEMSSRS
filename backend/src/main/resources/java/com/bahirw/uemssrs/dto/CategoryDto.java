package com.bahirw.uemssrs.dto;

public class CategoryDto {
    private Long id;
    private String code;
    private String label;
    private String description;

    public CategoryDto() {}

    public CategoryDto(Long id, String code, String label, String description) {
        this.id = id;
        this.code = code;
        this.label = label;
        this.description = description;
    }

    public Long getId()                 { return id; }
    public void setId(Long id)          { this.id = id; }
    public String getCode()             { return code; }
    public void setCode(String c)       { this.code = c; }
    public String getLabel()            { return label; }
    public void setLabel(String l)      { this.label = l; }
    public String getDescription()      { return description; }
    public void setDescription(String d){ this.description = d; }
}
