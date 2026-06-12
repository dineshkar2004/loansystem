package com.loan.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationDetailsResponse {
    private Long id;
    private String referenceNumber;
    private String loanType;
    private Double loanAmount;
    private Integer tenureMonths;
    private Double monthlyIncome;
    private String status;
    private Integer creditScore;
    private LocalDateTime decisionDate;
    private String reasonCode;
    private String recheckGuidance;
    private String officerComment;
    private Long assignedOfficerId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private String applicantEmail;
    private String fullName;
    private String phone;
    private String panNumber;
    private String dateOfBirth;

    private List<DocumentDto> documents;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DocumentDto {
        private Long id;
        private String documentType;
        private String fileName;
        private String fileType;
        private Long fileSize;
    }
}
