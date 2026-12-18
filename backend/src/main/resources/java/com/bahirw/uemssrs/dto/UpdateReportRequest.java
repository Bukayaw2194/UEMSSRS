package com.bahirw.uemssrs.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class UpdateReportRequest {

    @NotNull(message = "Status is required.")
    private String status;

    private Long assignedToId;

    @Size(max = 1000, message = "Comment must be 1000 characters or fewer.")
    private String comment;

    public String getStatus()                 { return status; }
    public void setStatus(String s)           { this.status = s; }
    public Long getAssignedToId()             { return assignedToId; }
    public void setAssignedToId(Long id)      { this.assignedToId = id; }
    public String getComment()                { return comment; }
    public void setComment(String c)          { this.comment = c; }
}
