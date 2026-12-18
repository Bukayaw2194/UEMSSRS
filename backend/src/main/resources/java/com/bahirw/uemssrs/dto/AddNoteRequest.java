package com.bahirw.uemssrs.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AddNoteRequest {

    @NotBlank(message = "Note text is required.")
    @Size(min = 1, max = 10000, message = "Note must be between 1 and 10,000 characters.")
    private String noteText;

    private boolean internal = true;

    public String getNoteText()           { return noteText; }
    public void setNoteText(String n)     { this.noteText = n; }
    public boolean isInternal()           { return internal; }
    public void setInternal(boolean i)    { this.internal = i; }
}
