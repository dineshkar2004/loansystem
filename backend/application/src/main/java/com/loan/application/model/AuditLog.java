package com.loan.application.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long loanApplicationId;

    @Column(nullable = false)
    private String actorId;

    @Column(nullable = false)
    private String action;

    @Enumerated(EnumType.STRING)
    private LoanApplication.Status fromStatus;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LoanApplication.Status toStatus;

    private String reasonCode;

    @Column(columnDefinition = "TEXT")
    private String comment;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    @PrePersist
    protected void onCreate() {
        timestamp = LocalDateTime.now();
    }
}
