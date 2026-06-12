package com.loan.application.service;

import com.loan.application.dto.ApplicationDetailsResponse;
import com.loan.application.model.LoanApplication;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface OfficerService {
    Page<LoanApplication> getPendingQueue(String status, String loanType, String search, Pageable pageable);
    ApplicationDetailsResponse getApplicationDetails(Long applicationId);
    LoanApplication approveApplication(Long officerId, String officerEmail, Long applicationId, String comment);
    LoanApplication rejectApplication(Long officerId, String officerEmail, Long applicationId, String comment, String reasonCode);
    LoanApplication requestDocuments(Long officerId, String officerEmail, Long applicationId, String comment);
    List<LoanApplication> bulkApprove(Long officerId, String officerEmail, List<Long> applicationIds, String comment);
}
