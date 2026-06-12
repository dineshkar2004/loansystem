package com.loan.application.service;

import com.loan.application.model.LoanApplication;
import com.loan.application.model.UserProfile;

public interface PdfService {
    byte[] generateSanctionLetter(LoanApplication application, UserProfile profile);
}
