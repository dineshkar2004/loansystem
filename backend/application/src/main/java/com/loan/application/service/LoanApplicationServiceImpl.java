package com.loan.application.service;

import com.loan.application.model.Document;
import com.loan.application.model.LoanApplication;
import com.loan.application.model.LoanApplication.Status;
import com.loan.application.model.User;
import com.loan.application.model.UserProfile;
import com.loan.application.repository.DocumentRepository;
import com.loan.application.repository.LoanApplicationRepository;
import com.loan.application.repository.UserProfileRepository;
import com.loan.application.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class LoanApplicationServiceImpl implements LoanApplicationService {

    private final LoanApplicationRepository loanApplicationRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final DocumentRepository documentRepository;
    private final CreditEngineService creditEngineService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    @Override
    public LoanApplication getActiveDraft(Long userId) {
        return loanApplicationRepository.findByApplicantIdAndStatus(userId, Status.DRAFT)
                .orElseGet(() -> {
                    User applicant = userRepository.findById(userId)
                            .orElseThrow(() -> new IllegalArgumentException("User not found"));
                    return LoanApplication.builder()
                            .applicant(applicant)
                            .status(Status.DRAFT)
                            .loanAmount(0.0)
                            .tenureMonths(12)
                            .loanType(LoanApplication.LoanType.PERSONAL)
                            .build();
                });
    }

    @Override
    @Transactional
    public LoanApplication saveDraft(Long userId, LoanApplication draftRequest) {
        User applicant = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Optional<LoanApplication> existingDraftOpt = loanApplicationRepository.findByApplicantIdAndStatus(userId, Status.DRAFT);
        LoanApplication draft;

        if (existingDraftOpt.isPresent()) {
            draft = existingDraftOpt.get();
            draft.setLoanType(draftRequest.getLoanType());
            draft.setLoanAmount(draftRequest.getLoanAmount());
            draft.setTenureMonths(draftRequest.getTenureMonths());
            draft.setMonthlyIncome(draftRequest.getMonthlyIncome());
        } else {
            draft = LoanApplication.builder()
                    .applicant(applicant)
                    .loanType(draftRequest.getLoanType())
                    .loanAmount(draftRequest.getLoanAmount())
                    .tenureMonths(draftRequest.getTenureMonths())
                    .monthlyIncome(draftRequest.getMonthlyIncome())
                    .status(Status.DRAFT)
                    .build();
        }

        LoanApplication savedDraft = loanApplicationRepository.save(draft);
        
        auditLogService.logStateChange(
                savedDraft.getId(),
                applicant.getEmail(),
                "DRAFT_SAVED",
                null,
                Status.DRAFT,
                "DRAFT_SAVED",
                "Loan draft saved by applicant."
        );

        return savedDraft;
    }

    @Override
    @Transactional
    public LoanApplication submitApplication(Long userId, Long applicationId) {
        LoanApplication application = loanApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Loan application not found"));

        if (!application.getApplicant().getId().equals(userId)) {
            throw new SecurityException("Unauthorized submission");
        }

        if (application.getStatus() != Status.DRAFT && application.getStatus() != Status.ADDITIONAL_DOCS_REQUESTED) {
            throw new IllegalArgumentException("Application is already submitted");
        }

        List<Document> docs = documentRepository.findByLoanApplicationId(applicationId);
        if (docs.isEmpty()) {
            throw new IllegalArgumentException("Please upload all required files (ID Proof, Salary Slips, Bank Statements) before submitting.");
        }

        UserProfile profile = userProfileRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Applicant user profile not found. Please complete signup details."));

        String pan = profile.getPanNumber();
        if (pan == null || pan.trim().isEmpty()) {
            throw new IllegalArgumentException("PAN number is missing from applicant profile");
        }

        if (application.getMonthlyIncome() == null || application.getMonthlyIncome() <= 0) {
            try {
                application.setMonthlyIncome(Double.parseDouble(profile.getMonthlyIncome()));
            } catch (Exception e) {
                application.setMonthlyIncome(0.0);
            }
        }

        Status oldStatus = application.getStatus();
        
        auditLogService.logStateChange(
                application.getId(),
                application.getApplicant().getEmail(),
                "SUBMITTED",
                oldStatus,
                Status.SUBMITTED,
                "SUBMIT_SUCCESS",
                "Loan application submitted for auto-scoring."
        );

        int score = creditEngineService.getCreditScore(pan);
        application.setCreditScore(score);

        Status finalStatus;
        String reason = "";
        String guidance = "";

        if (score >= 700) {
            finalStatus = Status.APPROVED;
            application.setDecisionDate(LocalDateTime.now());
            reason = "AUTO_APPROVED_SCORE_" + score;
            application.setOfficerComment("Auto-approved by Credit Engine. Score: " + score);
        } else if (score < 550) {
            finalStatus = Status.REJECTED;
            application.setDecisionDate(LocalDateTime.now());
            reason = "AUTO_REJECT_SCORE_" + score;
            guidance = "Your credit score (" + score + ") is below the minimum required threshold of 550. We suggest paying off existing credits and checking back in 6 months.";
            application.setReasonCode(reason);
            application.setRecheckGuidance(guidance);
            application.setOfficerComment("Auto-rejected by Credit Engine. Score: " + score);
        } else {
            finalStatus = Status.UNDER_REVIEW;
            application.setOfficerComment("Routed for manual review. Score: " + score);
        }

        application.setStatus(finalStatus);
        LoanApplication updatedApp = loanApplicationRepository.save(application);

        auditLogService.logStateChange(
                updatedApp.getId(),
                "CREDIT_ENGINE",
                finalStatus == Status.UNDER_REVIEW ? "ROUTED_TO_QUEUE" : "AUTO_DECISION",
                Status.SUBMITTED,
                finalStatus,
                reason.isEmpty() ? "SCORE_" + score : reason,
                finalStatus == Status.UNDER_REVIEW ? "Credit score " + score + " requires manual review." : "Credit engine decision complete."
        );

        notificationService.sendStatusNotification(
                application.getApplicant().getEmail(),
                profile.getPhone(),
                application.getReferenceNumber(),
                oldStatus,
                finalStatus,
                finalStatus == Status.REJECTED ? guidance : "Status updated."
        );

        return updatedApp;
    }

    @Override
    public List<LoanApplication> getApplicationHistory(Long userId) {
        return loanApplicationRepository.findByApplicantIdOrderByCreatedAtDesc(userId);
    }

    @Override
    public LoanApplication getApplicationDetails(Long applicationId) {
        return loanApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Loan application not found"));
    }
}
