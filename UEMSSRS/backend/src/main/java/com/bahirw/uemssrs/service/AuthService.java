package com.bahirw.uemssrs.service;

import com.bahirw.uemssrs.config.AppProperties;
import com.bahirw.uemssrs.dto.LoginRequest;
import com.bahirw.uemssrs.dto.LoginResponse;
import com.bahirw.uemssrs.entity.Officer;
import com.bahirw.uemssrs.security.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final AppProperties appProperties;
    private final AuditService auditService;

    public AuthService(AuthenticationManager authenticationManager,
                       JwtService jwtService,
                       AppProperties appProperties,
                       AuditService auditService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.appProperties = appProperties;
        this.auditService = auditService;
    }

    public LoginResponse login(LoginRequest req, HttpServletRequest httpRequest) {
        try {
            var authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getUsername(), req.getPassword())
            );

            Officer officer = (Officer) authentication.getPrincipal();
            String token = jwtService.generateToken(officer);

            try {
                auditService.log(AuditService.ACTOR_OFFICER, officer.getUsername(),
                        AuditService.ACTION_LOGIN, "OFFICER", officer.getUsername(),
                        httpRequest, null);
            } catch (Exception auditEx) {
                log.warn("Audit log failed for login: {}", auditEx.getMessage());
            }

            log.info("Officer login successful: username={}", officer.getUsername());

            return new LoginResponse(
                token,
                officer.getUsername(),
                officer.getFullName(),
                officer.getRole().name(),
                appProperties.getJwt().getExpirationMs()
            );

        } catch (AuthenticationException e) {
            try {
                auditService.log(AuditService.ACTOR_OFFICER, req.getUsername(),
                        AuditService.ACTION_LOGIN_FAILED, "OFFICER", req.getUsername(),
                        httpRequest, "Authentication failed");
            } catch (Exception auditEx) {
                log.warn("Audit log failed for login failure: {}", auditEx.getMessage());
            }
            throw new BadCredentialsException("Invalid credentials.");
        }
    }
}
