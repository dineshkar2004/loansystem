package com.loan.application.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "loan_applications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoanApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String referenceNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User applicant;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LoanType loanType;

    @Column(nullable = false)
    private Double loanAmount;

    @Column(nullable = false)
    private Integer tenureMonths;

    private Double monthlyIncome;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    private Integer creditScore;

    private LocalDateTime decisionDate;

    private String reasonCode;

    @Column(columnDefinition = "TEXT")
    private String recheckGuidance;

    @Column(columnDefinition = "TEXT")
    private String officerComment;

    private Long assignedOfficerId;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (referenceNumber == null) {
            referenceNumber = "LOAN-" + (System.currentTimeMillis() % 10000000);
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public enum LoanType {
        PERSONAL,
        HOME
    }

    public enum Status {
        DRAFT,
        SUBMITTED,
        UNDER_REVIEW,
        APPROVED,
        REJECTED,
        ADDITIONAL_DOCS_REQUESTED
    }
}
