package com.loan.application.controller;

import com.loan.application.dto.AdminStatsResponse;
import com.loan.application.model.AuditLog;
import com.loan.application.model.LoanApplication;
import com.loan.application.model.User;
import com.loan.application.repository.AuditLogRepository;
import com.loan.application.repository.LoanApplicationRepository;
import com.loan.application.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final LoanApplicationRepository loanApplicationRepository;
    private final AuditLogRepository auditLogRepository;

    @GetMapping("/stats")
    public ResponseEntity<AdminStatsResponse> getStats() {
        List<User> allUsers = userRepository.findAll();
        List<LoanApplication> allApps = loanApplicationRepository.findAll();
        List<AuditLog> allLogs = auditLogRepository.findAllByOrderByTimestampDesc();

        long totalUsers = allUsers.size();
        long totalApplications = allApps.size();

        // Calculate Role distribution counts
        Map<String, Long> roleCounts = allUsers.stream()
                .collect(Collectors.groupingBy(u -> u.getRole().name(), Collectors.counting()));

        // Ensure all possible roles are in the map for consistency
        for (User.Role role : User.Role.values()) {
            roleCounts.putIfAbsent(role.name(), 0L);
        }

        // Calculate Status distribution counts
        Map<String, Long> statusCounts = allApps.stream()
                .collect(Collectors.groupingBy(app -> app.getStatus().name(), Collectors.counting()));

        for (LoanApplication.Status status : LoanApplication.Status.values()) {
            statusCounts.putIfAbsent(status.name(), 0L);
        }

        // Cumulative non-draft loan amount and average calculation
        List<LoanApplication> nonDraftApps = allApps.stream()
                .filter(app -> app.getStatus() != LoanApplication.Status.DRAFT)
                .collect(Collectors.toList());

        double totalLoanAmount = nonDraftApps.stream()
                .mapToDouble(LoanApplication::getLoanAmount)
                .sum();

        double averageLoanAmount = nonDraftApps.isEmpty() ? 0 : totalLoanAmount / nonDraftApps.size();

        // Take last 10 audit logs representing recent system activities
        List<AuditLog> recentLogs = allLogs.stream()
                .limit(10)
                .collect(Collectors.toList());

        AdminStatsResponse response = AdminStatsResponse.builder()
                .totalUsers(totalUsers)
                .totalApplications(totalApplications)
                .totalLoanAmount(totalLoanAmount)
                .averageLoanAmount(averageLoanAmount)
                .statusCounts(statusCounts)
                .roleCounts(roleCounts)
                .recentActivities(recentLogs)
                .build();

        return ResponseEntity.ok(response);
    }
}
