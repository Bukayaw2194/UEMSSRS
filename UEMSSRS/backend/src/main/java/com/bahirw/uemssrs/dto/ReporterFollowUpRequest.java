package com.bahirw.uemssrs.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class ReporterFollowUpRequest {

    @NotBlank(message = "Case reference is required.")
    @Pattern(regexp = "^BHR-\\d{4}-[A-Z0-9]{5}$", message = "Invalid case reference format.")
    private String caseReference;

    @NotBlank(message = "Access code is required.")
    @Size(min = 8, max = 64, message = "Invalid access code.")
    private String accessCode;

    @Size(max = 5000, message = "Message must be 5000 characters or fewer.")
    private String additionalMessage;

    public String getCaseReference()           { return caseReference; }
    public void setCaseReference(String c)     { this.caseReference = c; }
    public String getAccessCode()              { return accessCode; }
    public void setAccessCode(String a)        { this.accessCode = a; }
    public String getAdditionalMessage()       { return additionalMessage; }
    public void setAdditionalMessage(String m) { this.additionalMessage = m; }
}
