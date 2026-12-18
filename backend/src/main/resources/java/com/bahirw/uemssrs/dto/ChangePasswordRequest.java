package com.bahirw.uemssrs.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ChangePasswordRequest {

    @NotBlank(message = "Current password is required.")
    private String currentPassword;

    @NotBlank(message = "New password is required.")
    @Size(min = 8, max = 128, message = "New password must be between 8 and 128 characters.")
    private String newPassword;

    @NotBlank(message = "Password confirmation is required.")
    private String confirmPassword;

    public String getCurrentPassword()          { return currentPassword; }
    public void setCurrentPassword(String p)    { this.currentPassword = p; }
    public String getNewPassword()              { return newPassword; }
    public void setNewPassword(String p)        { this.newPassword = p; }
    public String getConfirmPassword()          { return confirmPassword; }
    public void setConfirmPassword(String p)    { this.confirmPassword = p; }
}
