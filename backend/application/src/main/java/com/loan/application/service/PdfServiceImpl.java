package com.loan.application.service;

import com.loan.application.model.LoanApplication;
import com.loan.application.model.UserProfile;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.format.DateTimeFormatter;

@Service
@Slf4j
public class PdfServiceImpl implements PdfService {

    @Override
    public byte[] generateSanctionLetter(LoanApplication application, UserProfile profile) {
        log.info("Generating sanction letter PDF for loan application: {}", application.getReferenceNumber());
        
        try (PDDocument document = new PDDocument()) {
            PDPage page = new PDPage();
            document.addPage(page);

            try (PDPageContentStream contentStream = new PDPageContentStream(document, page)) {
                PDType1Font fontBold = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
                PDType1Font fontRegular = new PDType1Font(Standard14Fonts.FontName.HELVETICA);

                contentStream.beginText();
                contentStream.setFont(fontBold, 20);
                contentStream.setLeading(25);
                contentStream.newLineAtOffset(50, 750);
                
                contentStream.showText("GLOBAL BANKING CORPORATION");
                contentStream.newLine();
                contentStream.setFont(fontRegular, 10);
                contentStream.showText("Digital Lending Division | Head Office: Financial Center");
                contentStream.newLine();
                contentStream.showText("--------------------------------------------------------------------------------------------------");
                contentStream.newLine();
                contentStream.newLine();
                
                contentStream.setFont(fontBold, 14);
                contentStream.showText("LOAN SANCTION LETTER");
                contentStream.newLine();
                contentStream.newLine();
                
                contentStream.setFont(fontRegular, 12);
                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd-MMM-yyyy HH:mm");
                String dateStr = application.getDecisionDate() != null ? application.getDecisionDate().format(formatter) : application.getUpdatedAt().format(formatter);
                
                contentStream.showText("Date: " + dateStr);
                contentStream.newLine();
                contentStream.showText("Application Ref No: " + application.getReferenceNumber());
                contentStream.newLine();
                contentStream.newLine();
                
                contentStream.setFont(fontBold, 12);
                contentStream.showText("Applicant Details:");
                contentStream.newLine();
                contentStream.setFont(fontRegular, 12);
                contentStream.showText("Name: " + (profile != null ? profile.getFullName() : "N/A"));
                contentStream.newLine();
                contentStream.showText("Phone: " + (profile != null ? profile.getPhone() : "N/A"));
                contentStream.newLine();
                contentStream.showText("PAN Number: " + (profile != null ? profile.getPanNumber() : "N/A"));
                contentStream.newLine();
                contentStream.newLine();
                
                contentStream.setFont(fontBold, 12);
                contentStream.showText("Sanctioned Loan Terms:");
                contentStream.newLine();
                contentStream.setFont(fontRegular, 12);
                contentStream.showText("Loan Type: " + application.getLoanType().name());
                contentStream.newLine();
                contentStream.showText("Sanctioned Amount: INR " + String.format("%,.2f", application.getLoanAmount()));
                contentStream.newLine();
                contentStream.showText("Tenure: " + application.getTenureMonths() + " Months");
                contentStream.newLine();
                
                double interestRate = application.getLoanType() == LoanApplication.LoanType.HOME ? 8.5 : 12.0;
                contentStream.showText(String.format("Interest Rate: %.2f%% per annum (Fixed)", interestRate));
                contentStream.newLine();
                
                double p = application.getLoanAmount();
                double r = (interestRate / 12) / 100;
                int n = application.getTenureMonths();
                double emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
                contentStream.showText(String.format("Estimated Monthly Installment (EMI): INR %,.2f", emi));
                contentStream.newLine();
                contentStream.newLine();
                
                contentStream.setFont(fontBold, 10);
                contentStream.showText("Terms and Conditions:");
                contentStream.newLine();
                contentStream.setFont(fontRegular, 9);
                contentStream.showText("1. This sanction is subject to satisfactory verification of original documents.");
                contentStream.newLine();
                contentStream.showText("2. The bank reserves the right to withdraw or modify this sanction at any time prior to disbursement.");
                contentStream.newLine();
                contentStream.showText("3. This offer is valid for 30 days from the date of issuance.");
                contentStream.newLine();
                contentStream.newLine();
                contentStream.newLine();
                
                contentStream.setFont(fontBold, 11);
                contentStream.showText("Authorized Signatory");
                contentStream.newLine();
                contentStream.setFont(fontRegular, 9);
                contentStream.showText("Digital Loan Origination System");
                contentStream.newLine();
                
                contentStream.endText();
            }

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            document.save(baos);
            return baos.toByteArray();
            
        } catch (IOException e) {
            log.error("Failed to generate loan sanction letter PDF", e);
            throw new RuntimeException("Error generating sanction letter PDF", e);
        }
    }
}
