package com.loan.application.service;

import com.loan.application.dto.ApplicationDetailsResponse;
import com.loan.application.dto.ApplicationDetailsResponse.DocumentDto;
import com.loan.application.model.Document;
import com.loan.application.model.LoanApplication;
import com.loan.application.model.LoanApplication.Status;
import com.loan.application.model.UserProfile;
import com.loan.application.repository.DocumentRepository;
import com.loan.application.repository.LoanApplicationRepository;
import com.loan.application.repository.LoanApplicationSpecifications;
import com.loan.application.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OfficerServiceImpl implements OfficerService {

    private final LoanApplicationRepository loanApplicationRepository;
    private final UserProfileRepository userProfileRepository;
    private final DocumentRepository documentRepository;
    private final AuditLogService auditLogService;
    private final NotificationService notificationService;

    @Override
    public Page<LoanApplication> getPendingQueue(String status, String loanType, String search, Pageable pageable) {
        Status parsedStatus = null;
        if (status != null && !status.trim().isEmpty()) {
            parsedStatus = Status.valueOf(status.toUpperCase().trim());
        } else {
            parsedStatus = Status.UNDER_REVIEW;
        }

        LoanApplication.LoanType parsedType = null;
        if (loanType != null && !loanType.trim().isEmpty()) {
            parsedType = LoanApplication.LoanType.valueOf(loanType.toUpperCase().trim());
        }

        Specification<LoanApplication> spec = Specification.where(LoanApplicationSpecifications.hasStatus(parsedStatus))
                .and(LoanApplicationSpecifications.hasLoanType(parsedType))
                .and(LoanApplicationSpecifications.searchReferenceOrEmail(search));

        return loanApplicationRepository.findAll(spec, pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public ApplicationDetailsResponse getApplicationDetails(Long applicationId) {
        LoanApplication application = loanApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Loan application not found"));

        UserProfile profile = userProfileRepository.findById(application.getApplicant().getId()).orElse(null);
        List<Document> documents = documentRepository.findByLoanApplicationId(applicationId);

        List<DocumentDto> documentDtos = documents.stream()
                .map(d -> DocumentDto.builder()
                        .id(d.getId())
                        .documentType(d.getDocumentType().name())
                        .fileName(d.getFileName())
                        .fileType(d.getFileType())
                        .fileSize(d.getFileSize())
                        .build())
                .collect(Collectors.toList());

        return ApplicationDetailsResponse.builder()
                .id(application.getId())
                .referenceNumber(application.getReferenceNumber())
                .loanType(application.getLoanType().name())
                .loanAmount(application.getLoanAmount())
                .tenureMonths(application.getTenureMonths())
                .monthlyIncome(application.getMonthlyIncome())
                .status(application.getStatus().name())
                .creditScore(application.getCreditScore())
                .decisionDate(application.getDecisionDate())
                .reasonCode(application.getReasonCode())
                .recheckGuidance(application.getRecheckGuidance())
                .officerComment(application.getOfficerComment())
                .assignedOfficerId(application.getAssignedOfficerId())
                .createdAt(application.getCreatedAt())
                .updatedAt(application.getUpdatedAt())
                .applicantEmail(application.getApplicant().getEmail())
                .fullName(profile != null ? profile.getFullName() : "N/A")
                .phone(profile != null ? profile.getPhone() : "N/A")
                .panNumber(profile != null ? profile.getPanNumber() : "N/A")
                .dateOfBirth(profile != null ? profile.getDateOfBirth() : "N/A")
                .documents(documentDtos)
                .build();
    }

    @Override
    @Transactional
    public LoanApplication approveApplication(Long officerId, String officerEmail, Long applicationId, String comment) {
        if (comment == null || comment.trim().isEmpty()) {
            throw new IllegalArgumentException("Comment is mandatory for approval");
        }

        LoanApplication application = loanApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Loan application not found"));

        if (application.getStatus() != Status.UNDER_REVIEW) {
            throw new IllegalArgumentException("Application status must be UNDER_REVIEW to approve");
        }

        Status oldStatus = application.getStatus();
        application.setStatus(Status.APPROVED);
        application.setAssignedOfficerId(officerId);
        application.setOfficerComment(comment);
        application.setDecisionDate(LocalDateTime.now());

        LoanApplication saved = loanApplicationRepository.save(application);

        auditLogService.logStateChange(
                application.getId(),
                officerEmail,
                "MANUAL_APPROVAL",
                oldStatus,
                Status.APPROVED,
                "APPROVED_BY_OFFICER",
                comment
        );

        UserProfile profile = userProfileRepository.findById(application.getApplicant().getId()).orElse(null);
        String phone = profile != null ? profile.getPhone() : "";

        notificationService.sendStatusNotification(
                application.getApplicant().getEmail(),
                phone,
                application.getReferenceNumber(),
                oldStatus,
                Status.APPROVED,
                "Approved. " + comment
        );

        return saved;
    }

    @Override
    @Transactional
    public LoanApplication rejectApplication(Long officerId, String officerEmail, Long applicationId, String comment, String reasonCode) {
        if (comment == null || comment.trim().isEmpty()) {
            throw new IllegalArgumentException("Comment is mandatory for rejection");
        }
        if (reasonCode == null || reasonCode.trim().isEmpty()) {
            throw new IllegalArgumentException("Reason code is mandatory for rejection");
        }

        LoanApplication application = loanApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Loan application not found"));

        if (application.getStatus() != Status.UNDER_REVIEW) {
            throw new IllegalArgumentException("Application status must be UNDER_REVIEW to reject");
        }

        Status oldStatus = application.getStatus();
        application.setStatus(Status.REJECTED);
        application.setAssignedOfficerId(officerId);
        application.setOfficerComment(comment);
        application.setReasonCode(reasonCode);
        application.setDecisionDate(LocalDateTime.now());
        
        String guidance = "Your loan request was declined under code: " + reasonCode + ". Guidance: Please review eligible criteria or contact customer support.";
        application.setRecheckGuidance(guidance);

        LoanApplication saved = loanApplicationRepository.save(application);

        auditLogService.logStateChange(
                application.getId(),
                officerEmail,
                "MANUAL_REJECTION",
                oldStatus,
                Status.REJECTED,
                reasonCode,
                comment
        );

        UserProfile profile = userProfileRepository.findById(application.getApplicant().getId()).orElse(null);
        String phone = profile != null ? profile.getPhone() : "";

        notificationService.sendStatusNotification(
                application.getApplicant().getEmail(),
                phone,
                application.getReferenceNumber(),
                oldStatus,
                Status.REJECTED,
                guidance + " Officer comment: " + comment
        );

        return saved;
    }

    @Override
    @Transactional
    public LoanApplication requestDocuments(Long officerId, String officerEmail, Long applicationId, String comment) {
        if (comment == null || comment.trim().isEmpty()) {
            throw new IllegalArgumentException("Comment is mandatory to request additional documents");
        }

        LoanApplication application = loanApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Loan application not found"));

        if (application.getStatus() != Status.UNDER_REVIEW) {
            throw new IllegalArgumentException("Application status must be UNDER_REVIEW to request documents");
        }

        Status oldStatus = application.getStatus();
        application.setStatus(Status.ADDITIONAL_DOCS_REQUESTED);
        application.setAssignedOfficerId(officerId);
        application.setOfficerComment(comment);
        application.setReasonCode("DOCUMENTS_REQUESTED");

        LoanApplication saved = loanApplicationRepository.save(application);

        auditLogService.logStateChange(
                application.getId(),
                officerEmail,
                "REQUEST_ADDITIONAL_DOCUMENTS",
                oldStatus,
                Status.ADDITIONAL_DOCS_REQUESTED,
                "DOCUMENTS_REQUESTED",
                comment
        );

        UserProfile profile = userProfileRepository.findById(application.getApplicant().getId()).orElse(null);
        String phone = profile != null ? profile.getPhone() : "";

        notificationService.sendStatusNotification(
                application.getApplicant().getEmail(),
                phone,
                application.getReferenceNumber(),
                oldStatus,
                Status.ADDITIONAL_DOCS_REQUESTED,
                "Additional documents requested. Officer Comment: " + comment
        );

        return saved;
    }

    @Override
    @Transactional
    public List<LoanApplication> bulkApprove(Long officerId, String officerEmail, List<Long> applicationIds, String comment) {
        if (comment == null || comment.trim().isEmpty()) {
            throw new IllegalArgumentException("Comment is mandatory for bulk approval");
        }
        if (applicationIds == null || applicationIds.isEmpty()) {
            throw new IllegalArgumentException("Application list cannot be empty");
        }
        if (applicationIds.size() > 10) {
            throw new IllegalArgumentException("Bulk approval is limited to a maximum of 10 applications at once");
        }

        List<LoanApplication> updatedList = new ArrayList<>();
        for (Long id : applicationIds) {
            LoanApplication app = approveApplication(officerId, officerEmail, id, comment);
            updatedList.add(app);
        }
        return updatedList;
    }
}
