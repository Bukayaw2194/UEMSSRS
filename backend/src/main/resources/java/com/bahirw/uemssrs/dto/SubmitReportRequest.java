package com.bahirw.uemssrs.dto;

import jakarta.validation.constraints.*;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

public class SubmitReportRequest {

    @NotNull(message = "Please indicate whether this report is anonymous.")
    private Boolean anonymous;

    @Size(max = 255, message = "Name must be 255 characters or fewer.")
    private String reporterName;

    @Email(message = "Please enter a valid email address.")
    @Size(max = 255, message = "Email must be 255 characters or fewer.")
    private String reporterEmail;

    @Size(max = 50, message = "Phone number must be 50 characters or fewer.")
    private String reporterPhone;

    @NotNull(message = "Please select a misconduct category.")
    private Long categoryId;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate incidentDate;

    @Size(max = 500, message = "Location must be 500 characters or fewer.")
    private String incidentLocation;

    @Size(max = 2000, message = "People involved must be 2000 characters or fewer.")
    private String peopleInvolved;

    @NotBlank(message = "Please provide a description of the incident.")
    @Size(min = 20, max = 10000, message = "Description must be between 20 and 10,000 characters.")
    private String description;

    public Boolean getAnonymous()              { return anonymous; }
    public void setAnonymous(Boolean a)        { this.anonymous = a; }
    public String getReporterName()            { return reporterName; }
    public void setReporterName(String n)      { this.reporterName = n; }
    public String getReporterEmail()           { return reporterEmail; }
    public void setReporterEmail(String e)     { this.reporterEmail = e; }
    public String getReporterPhone()           { return reporterPhone; }
    public void setReporterPhone(String p)     { this.reporterPhone = p; }
    public Long getCategoryId()                { return categoryId; }
    public void setCategoryId(Long c)          { this.categoryId = c; }
    public LocalDate getIncidentDate()         { return incidentDate; }
    public void setIncidentDate(LocalDate d)   { this.incidentDate = d; }
    public String getIncidentLocation()        { return incidentLocation; }
    public void setIncidentLocation(String l)  { this.incidentLocation = l; }
    public String getPeopleInvolved()          { return peopleInvolved; }
    public void setPeopleInvolved(String p)    { this.peopleInvolved = p; }
    public String getDescription()             { return description; }
    public void setDescription(String d)       { this.description = d; }
}
