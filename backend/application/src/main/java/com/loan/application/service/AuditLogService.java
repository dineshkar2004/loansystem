package com.loan.application.service;

import com.loan.application.model.AuditLog;
import com.loan.application.model.LoanApplication.Status;

import java.util.List;

public interface AuditLogService {
    void logStateChange(Long loanApplicationId, String actorId, String action, Status fromStatus, Status toStatus, String reasonCode, String comment);
    List<AuditLog> getAllLogs();
    String exportLogsToCsv();
}
