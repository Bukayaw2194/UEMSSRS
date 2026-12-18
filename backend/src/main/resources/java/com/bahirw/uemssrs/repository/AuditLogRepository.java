package com.bahirw.uemssrs.repository;

import com.bahirw.uemssrs.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    Page<AuditLog> findByTargetIdOrderByOccurredAtDesc(String targetId, Pageable pageable);
    Page<AuditLog> findByActorIdOrderByOccurredAtDesc(String actorId, Pageable pageable);

    /** Filtered paginated audit log — all params optional. */
    @Query("""
        SELECT a FROM AuditLog a
        WHERE (:actorId   IS NULL OR LOWER(a.actorId)  LIKE LOWER(CONCAT('%', :actorId, '%')))
          AND (:action    IS NULL OR a.action           = :action)
          AND (:targetId  IS NULL OR a.targetId         = :targetId)
        ORDER BY a.occurredAt DESC
    """)
    Page<AuditLog> findFiltered(
            @Param("actorId")  String actorId,
            @Param("action")   String action,
            @Param("targetId") String targetId,
            Pageable pageable
    );
}
