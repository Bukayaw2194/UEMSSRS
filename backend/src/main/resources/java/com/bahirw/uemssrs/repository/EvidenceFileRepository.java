package com.bahirw.uemssrs.repository;

import com.bahirw.uemssrs.entity.EvidenceFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EvidenceFileRepository extends JpaRepository<EvidenceFile, Long> {
    List<EvidenceFile> findByReportId(Long reportId);
    Optional<EvidenceFile> findByStoredName(String storedName);
}
