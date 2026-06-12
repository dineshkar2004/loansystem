package com.loan.application.service;

import com.loan.application.model.LoanApplication.Status;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class NotificationServiceImpl implements NotificationService {

    @Override
    public void sendStatusNotification(String email, String phone, String referenceNumber, Status fromStatus, Status toStatus, String reason) {
        log.info("Triggered status change notification for loan {}: {} -> {}", referenceNumber, fromStatus, toStatus);
        
        String emailSubject = "Update on your Loan Application " + referenceNumber;
        String emailBody = String.format(
                "Dear Customer,\n\n" +
                "Your loan application %s has changed status from %s to %s.\n" +
                "%s\n\n" +
                "Thank you for choosing our Digital Loan Origination platform.\n\n" +
                "Regards,\nGlobal Banking Team",
                referenceNumber, fromStatus, toStatus,
                (reason != null && !reason.isEmpty()) ? "Details: " + reason : ""
        );
        
        String smsBody = String.format(
                "[Global Bank] Status for loan %s updated to %s. Status change: %s -> %s.",
                referenceNumber, toStatus, fromStatus, toStatus
        );

        System.out.println("==================== SES EMAIL DISPATCHED ====================");
        System.out.println("To: " + email);
        System.out.println("Subject: " + emailSubject);
        System.out.println("Body:\n" + emailBody);
        System.out.println("=============================================================");

        System.out.println("==================== SNS SMS DISPATCHED =====================");
        System.out.println("To: " + phone);
        System.out.println("Message: " + smsBody);
        System.out.println("=============================================================");
        
        log.info("Email SES mock delivered to {}", email);
        log.info("SMS SNS mock delivered to {}", phone);
    }
}
