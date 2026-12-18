package com.bahirw.uemssrs.service;

import com.bahirw.uemssrs.entity.AuditLog;
import com.bahirw.uemssrs.repository.AuditLogRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public static final String ACTOR_OFFICER   = "OFFICER";
    public static final String ACTOR_REPORTER  = "REPORTER";
    public static final String ACTOR_SYSTEM    = "SYSTEM";

    public static final String ACTION_SUBMIT_REPORT      = "SUBMIT_REPORT";
    public static final String ACTION_VIEW_REPORT        = "VIEW_REPORT";
    public static final String ACTION_FOLLOW_UP          = "FOLLOW_UP";
    public static final String ACTION_ASSIGN_CASE        = "ASSIGN_CASE";
    public static final String ACTION_UPDATE_STATUS      = "UPDATE_STATUS";
    public static final String ACTION_ADD_NOTE           = "ADD_NOTE";
    public static final String ACTION_DOWNLOAD_EVIDENCE  = "DOWNLOAD_EVIDENCE";
    public static final String ACTION_LOGIN              = "LOGIN";
    public static final String ACTION_LOGIN_FAILED       = "LOGIN_FAILED";

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void log(String actorType, String actorId, String action,
                    String targetType, String targetId,
                    HttpServletRequest request, String detail) {

        AuditLog entry = new AuditLog();
        entry.setActorType(actorType);
        entry.setActorId(actorId);
        entry.setAction(action);
        entry.setTargetType(targetType);
        entry.setTargetId(targetId);
        entry.setIpAddress(extractIp(request));
        entry.setUserAgent(truncate(request != null ? request.getHeader("User-Agent") : null, 500));
        entry.setDetail(truncate(detail, 1000));

        auditLogRepository.save(entry);
    }

    private String truncate(String s, int max) {
        if (s == null) return null;
        return s.length() <= max ? s : s.substring(0, max);
    }

    private String extractIp(HttpServletRequest request) {
        if (request == null) return null;
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
