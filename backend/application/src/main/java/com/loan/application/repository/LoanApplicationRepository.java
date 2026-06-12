package com.loan.application.repository;

import com.loan.application.model.LoanApplication;
import com.loan.application.model.LoanApplication.Status;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LoanApplicationRepository extends JpaRepository<LoanApplication, Long>, JpaSpecificationExecutor<LoanApplication> {
    Optional<LoanApplication> findByApplicantIdAndStatus(Long applicantId, Status status);
    List<LoanApplication> findByApplicantIdOrderByCreatedAtDesc(Long applicantId);
    Page<LoanApplication> findByStatus(Status status, Pageable pageable);
    Optional<LoanApplication> findByReferenceNumber(String referenceNumber);
}
