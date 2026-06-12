package com.loan.application.service;

import com.loan.application.model.LoanApplication;

import java.util.List;

public interface LoanApplicationService {
    LoanApplication getActiveDraft(Long userId);
    LoanApplication saveDraft(Long userId, LoanApplication draftRequest);
    LoanApplication submitApplication(Long userId, Long applicationId);
    List<LoanApplication> getApplicationHistory(Long userId);
    LoanApplication getApplicationDetails(Long applicationId);
}
