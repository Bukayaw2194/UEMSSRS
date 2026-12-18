package com.bahirw.uemssrs.service;

import com.bahirw.uemssrs.config.AppProperties;
import com.bahirw.uemssrs.exception.FileStorageException;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.*;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Logger log = LoggerFactory.getLogger(FileStorageService.class);

    private final AppProperties appProperties;
    private Path storageRoot;

    public FileStorageService(AppProperties appProperties) {
        this.appProperties = appProperties;
    }

    @PostConstruct
    public void init() {
        storageRoot = Path.of(appProperties.getUpload().getDir()).toAbsolutePath().normalize();
        try {
            Files.createDirectories(storageRoot);
        } catch (IOException e) {
            throw new FileStorageException("Cannot initialise upload directory: " + storageRoot, e);
        }
        log.info("Evidence storage initialised at {}", storageRoot);
    }

    public String store(MultipartFile file) {
        validateFile(file);

        String storedName = UUID.randomUUID() + "." + safeExtension(file.getOriginalFilename());
        Path target = storageRoot.resolve(storedName).normalize();

        if (!target.startsWith(storageRoot)) {
            throw new FileStorageException("Path traversal attempt detected.");
        }

        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new FileStorageException("Failed to store evidence file.", e);
        }

        log.info("Evidence stored: storedName={}, size={}", storedName, file.getSize());
        return storedName;
    }

    public Path resolveStoredFile(String storedName) {
        if (storedName.contains("/") || storedName.contains("\\") || storedName.contains("..")) {
            throw new FileStorageException("Invalid stored filename.");
        }
        Path file = storageRoot.resolve(storedName).normalize();
        if (!file.startsWith(storageRoot)) {
            throw new FileStorageException("Path traversal attempt detected.");
        }
        if (!Files.exists(file)) {
            throw new FileStorageException("Evidence file not found.");
        }
        return file;
    }

    public void delete(String storedName) {
        try {
            Path file = resolveStoredFile(storedName);
            Files.deleteIfExists(file);
        } catch (Exception e) {
            log.warn("Could not delete evidence file: {}", storedName);
        }
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new FileStorageException("File is empty.");
        }
        if (file.getSize() > appProperties.getUpload().getMaxSizeBytes()) {
            throw new FileStorageException("File exceeds maximum allowed size of "
                + (appProperties.getUpload().getMaxSizeBytes() / 1_048_576) + " MB.");
        }
        String contentType = file.getContentType();
        if (contentType == null || !appProperties.getUpload().getAllowedTypes().contains(contentType)) {
            throw new FileStorageException("File type '" + contentType + "' is not permitted.");
        }
    }

    private String safeExtension(String originalName) {
        if (originalName == null || !originalName.contains(".")) return "bin";
        String ext = originalName.substring(originalName.lastIndexOf('.') + 1);
        return ext.replaceAll("[^a-zA-Z0-9]", "").toLowerCase();
    }
}
