package com.bahirw.uemssrs.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class UpdateProfileRequest {

    @NotBlank(message = "Full name is required.")
    @Size(max = 255, message = "Full name must be 255 characters or fewer.")
    private String fullName;

    @NotBlank(message = "Email is required.")
    @Email(message = "Please enter a valid email address.")
    @Size(max = 255, message = "Email must be 255 characters or fewer.")
    private String email;

    public String getFullName()           { return fullName; }
    public void setFullName(String n)     { this.fullName = n; }
    public String getEmail()              { return email; }
    public void setEmail(String e)        { this.email = e; }
}
