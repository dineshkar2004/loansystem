package com.loan.application.dto;

import com.loan.application.model.AuditLog;
import lombok.Builder;
import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
@Builder
public class AdminStatsResponse {
    private long totalUsers;
    private long totalApplications;
    private double totalLoanAmount;
    private double averageLoanAmount;
    private Map<String, Long> statusCounts;
    private Map<String, Long> roleCounts;
    private List<AuditLog> recentActivities;
}
