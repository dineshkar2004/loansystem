package com.loan.application.repository;

import com.loan.application.model.LoanApplication;
import com.loan.application.model.LoanApplication.Status;
import org.springframework.data.jpa.domain.Specification;

public class LoanApplicationSpecifications {

    public static Specification<LoanApplication> hasStatus(Status status) {
        return (root, query, cb) -> status == null ? null : cb.equal(root.get("status"), status);
    }

    public static Specification<LoanApplication> hasLoanType(LoanApplication.LoanType loanType) {
        return (root, query, cb) -> loanType == null ? null : cb.equal(root.get("loanType"), loanType);
    }

    public static Specification<LoanApplication> searchReferenceOrEmail(String keyword) {
        return (root, query, cb) -> {
            if (keyword == null || keyword.trim().isEmpty()) {
                return null;
            }
            String pattern = "%" + keyword.trim().toLowerCase() + "%";
            return cb.or(
                cb.like(cb.lower(root.get("referenceNumber")), pattern),
                cb.like(cb.lower(root.join("applicant").get("email")), pattern)
            );
        };
    }
}
