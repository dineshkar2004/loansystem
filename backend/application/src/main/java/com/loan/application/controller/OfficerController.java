package com.loan.application.controller;

import com.loan.application.dto.ApplicationDetailsResponse;
import com.loan.application.model.LoanApplication;
import com.loan.application.model.User;
import com.loan.application.repository.UserRepository;
import com.loan.application.service.OfficerService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/officer")
@RequiredArgsConstructor
public class OfficerController {

    private final OfficerService officerService;
    private final UserRepository userRepository;

    private User getOfficer(UserDetails userDetails) {
        return userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("Officer user not found"));
    }

    @GetMapping("/applications")
    public ResponseEntity<Page<LoanApplication>> getPendingQueue(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String loanType,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(officerService.getPendingQueue(status, loanType, search, pageRequest));
    }

    @GetMapping("/applications/{id}")
    public ResponseEntity<ApplicationDetailsResponse> getApplicationDetails(@PathVariable Long id) {
        return ResponseEntity.ok(officerService.getApplicationDetails(id));
    }

    @PostMapping("/applications/{id}/approve")
    public ResponseEntity<LoanApplication> approveApplication(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User officer = getOfficer(userDetails);
        String comment = body.get("comment");
        return ResponseEntity.ok(officerService.approveApplication(officer.getId(), officer.getEmail(), id, comment));
    }

    @PostMapping("/applications/{id}/reject")
    public ResponseEntity<LoanApplication> rejectApplication(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User officer = getOfficer(userDetails);
        String comment = body.get("comment");
        String reasonCode = body.get("reasonCode");
        return ResponseEntity.ok(officerService.rejectApplication(officer.getId(), officer.getEmail(), id, comment, reasonCode));
    }

    @PostMapping("/applications/{id}/request-docs")
    public ResponseEntity<LoanApplication> requestDocuments(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User officer = getOfficer(userDetails);
        String comment = body.get("comment");
        return ResponseEntity.ok(officerService.requestDocuments(officer.getId(), officer.getEmail(), id, comment));
    }

    @PostMapping("/applications/bulk-approve")
    public ResponseEntity<List<LoanApplication>> bulkApprove(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User officer = getOfficer(userDetails);
        @SuppressWarnings("unchecked")
        List<Integer> rawIds = (List<Integer>) body.get("applicationIds");
        List<Long> applicationIds = rawIds.stream().map(Integer::longValue).toList();
        String comment = (String) body.get("comment");
        return ResponseEntity.ok(officerService.bulkApprove(officer.getId(), officer.getEmail(), applicationIds, comment));
    }
}
