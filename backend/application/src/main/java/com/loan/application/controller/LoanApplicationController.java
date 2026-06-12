package com.loan.application.controller;

import com.loan.application.model.LoanApplication;
import com.loan.application.model.User;
import com.loan.application.model.UserProfile;
import com.loan.application.repository.UserProfileRepository;
import com.loan.application.repository.UserRepository;
import com.loan.application.service.LoanApplicationService;
import com.loan.application.service.PdfService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class LoanApplicationController {

    private final LoanApplicationService loanApplicationService;
    private final PdfService pdfService;
    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;

    private User getApplicant(UserDetails userDetails) {
        return userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    @GetMapping("/draft")
    public ResponseEntity<LoanApplication> getActiveDraft(@AuthenticationPrincipal UserDetails userDetails) {
        User applicant = getApplicant(userDetails);
        return ResponseEntity.ok(loanApplicationService.getActiveDraft(applicant.getId()));
    }

    @PostMapping("/draft")
    public ResponseEntity<LoanApplication> saveDraft(
            @RequestBody LoanApplication draftRequest,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User applicant = getApplicant(userDetails);
        return ResponseEntity.ok(loanApplicationService.saveDraft(applicant.getId(), draftRequest));
    }

    @PostMapping("/{id}/submit")
    public ResponseEntity<LoanApplication> submitApplication(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User applicant = getApplicant(userDetails);
        return ResponseEntity.ok(loanApplicationService.submitApplication(applicant.getId(), id));
    }

    @GetMapping("/history")
    public ResponseEntity<List<LoanApplication>> getApplicationHistory(@AuthenticationPrincipal UserDetails userDetails) {
        User applicant = getApplicant(userDetails);
        return ResponseEntity.ok(loanApplicationService.getApplicationHistory(applicant.getId()));
    }

    @GetMapping("/{id}/sanction-letter")
    public ResponseEntity<byte[]> getSanctionLetter(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User applicant = getApplicant(userDetails);
        LoanApplication application = loanApplicationService.getApplicationDetails(id);
        
        if (!application.getApplicant().getId().equals(applicant.getId()) && applicant.getRole() == User.Role.APPLICANT) {
            throw new SecurityException("Unauthorized sanction letter download");
        }
        
        if (application.getStatus() != LoanApplication.Status.APPROVED) {
            throw new IllegalArgumentException("Loan is not approved yet");
        }

        UserProfile profile = userProfileRepository.findById(application.getApplicant().getId()).orElse(null);
        byte[] pdfBytes = pdfService.generateSanctionLetter(application, profile);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"SanctionLetter_" + application.getReferenceNumber() + ".pdf\"")
                .body(pdfBytes);
    }
}
