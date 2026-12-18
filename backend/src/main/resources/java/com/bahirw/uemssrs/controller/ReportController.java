package com.bahirw.uemssrs.controller;

import com.bahirw.uemssrs.dto.*;
import com.bahirw.uemssrs.service.ReportService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    /**
     * Submit a new report (public endpoint — no authentication required).
     * Accepts multipart/form-data to support optional evidence uploads.
     */
    @PostMapping(consumes = {"multipart/form-data"})
    public ResponseEntity<SubmitReportResponse> submitReport(
            @Valid @ModelAttribute SubmitReportRequest req,
            @RequestPart(value = "files", required = false) List<MultipartFile> files,
            HttpServletRequest httpRequest) {
        SubmitReportResponse response = reportService.submitReport(req, files, httpRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Reporter follow-up — look up status using case reference + access code.
     */
    @PostMapping("/follow-up")
    public ResponseEntity<ReportStatusView> followUp(
            @Valid @RequestBody ReporterFollowUpRequest req,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(reportService.followUp(req, httpRequest));
    }
}
