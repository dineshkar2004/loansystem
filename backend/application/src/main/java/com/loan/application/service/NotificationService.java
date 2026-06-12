package com.loan.application.service;

import com.loan.application.model.LoanApplication.Status;

public interface NotificationService {
    void sendStatusNotification(String email, String phone, String referenceNumber, Status fromStatus, Status toStatus, String reason);
}
