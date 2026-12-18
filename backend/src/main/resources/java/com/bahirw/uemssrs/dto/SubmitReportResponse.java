package com.bahirw.uemssrs.dto;

public class SubmitReportResponse {
    private String caseReference;
    private String accessCode;
    private String message;

    public SubmitReportResponse() {}

    public SubmitReportResponse(String caseReference, String accessCode, String message) {
        this.caseReference = caseReference;
        this.accessCode = accessCode;
        this.message = message;
    }

    public String getCaseReference()       { return caseReference; }
    public void setCaseReference(String c) { this.caseReference = c; }
    public String getAccessCode()          { return accessCode; }
    public void setAccessCode(String a)    { this.accessCode = a; }
    public String getMessage()             { return message; }
    public void setMessage(String m)       { this.message = m; }
}
