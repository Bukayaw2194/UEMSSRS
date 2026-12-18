package com.bahirw.uemssrs.dto;

public class LoginResponse {
    private String token;
    private String username;
    private String fullName;
    private String role;
    private long expiresIn;

    public LoginResponse() {}

    public LoginResponse(String token, String username, String fullName, String role, long expiresIn) {
        this.token = token;
        this.username = username;
        this.fullName = fullName;
        this.role = role;
        this.expiresIn = expiresIn;
    }

    public String getToken()              { return token; }
    public void setToken(String t)        { this.token = t; }
    public String getUsername()           { return username; }
    public void setUsername(String u)     { this.username = u; }
    public String getFullName()           { return fullName; }
    public void setFullName(String n)     { this.fullName = n; }
    public String getRole()               { return role; }
    public void setRole(String r)         { this.role = r; }
    public long getExpiresIn()            { return expiresIn; }
    public void setExpiresIn(long e)      { this.expiresIn = e; }
}
