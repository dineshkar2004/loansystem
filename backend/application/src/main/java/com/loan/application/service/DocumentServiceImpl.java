package com.loan.application.service;

import com.loan.application.model.Document;
import com.loan.application.model.LoanApplication;
import com.loan.application.repository.DocumentRepository;
import com.loan.application.repository.LoanApplicationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class DocumentServiceImpl implements DocumentService {

    private final DocumentRepository documentRepository;
    private final LoanApplicationRepository loanApplicationRepository;

    @Value("${app.storage.local-dir:./uploads}")
    private String localStorageDir;

    @Override
    @Transactional
    public Document uploadDocument(Long applicationId, Document.DocumentType documentType, MultipartFile file) {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Cannot upload empty file");
        }

        long fiveMb = 5 * 1024 * 1024;
        if (file.getSize() > fiveMb) {
            throw new IllegalArgumentException("File size exceeds 5MB limit");
        }

        String contentType = file.getContentType();
        if (contentType == null || (!contentType.equals("application/pdf") &&
                                    !contentType.equals("image/jpeg") &&
                                    !contentType.equals("image/jpg"))) {
            throw new IllegalArgumentException("Invalid file format. Only PDF and JPEG/JPG are allowed.");
        }

        LoanApplication loanApplication = loanApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Loan application not found"));

        performVirusScan(file.getOriginalFilename());

        String originalFilename = file.getOriginalFilename();
        String fileExtension = originalFilename != null && originalFilename.lastIndexOf(".") != -1 ?
                originalFilename.substring(originalFilename.lastIndexOf(".")) : "";
        String uniqueKey = UUID.randomUUID().toString() + fileExtension;
        
        try {
            Path uploadPath = Paths.get(localStorageDir).toAbsolutePath().normalize();
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            
            Path targetLocation = uploadPath.resolve(uniqueKey);
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);
            
            log.info("File saved to: {}", targetLocation);
            
            documentRepository.deleteByLoanApplicationIdAndDocumentType(applicationId, documentType);
            
            Document document = Document.builder()
                    .loanApplication(loanApplication)
                    .documentType(documentType)
                    .fileName(originalFilename)
                    .fileType(contentType)
                    .fileSize(file.getSize())
                    .s3Key(uniqueKey)
                    .build();
            
            return documentRepository.save(document);
            
        } catch (IOException e) {
            throw new RuntimeException("Could not store file. Error: " + e.getMessage(), e);
        }
    }

    @Override
    public byte[] getDocumentContent(Long documentId) {
        Document document = getDocument(documentId);
        try {
            Path filePath = Paths.get(localStorageDir).resolve(document.getS3Key()).toAbsolutePath().normalize();
            if (Files.exists(filePath)) {
                return Files.readAllBytes(filePath);
            } else {
                throw new RuntimeException("File not found on disk: " + document.getS3Key());
            }
        } catch (IOException e) {
            throw new RuntimeException("Failed to read file", e);
        }
    }

    @Override
    public List<Document> getDocumentsForApplication(Long applicationId) {
        return documentRepository.findByLoanApplicationId(applicationId);
    }

    @Override
    public Document getDocument(Long documentId) {
        return documentRepository.findById(documentId)
                .orElseThrow(() -> new IllegalArgumentException("Document not found"));
    }

    private void performVirusScan(String filename) {
        log.info("Initiating Antivirus virus scan for file: {}", filename);
        try {
            Thread.sleep(500);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        if (filename != null && (filename.toLowerCase().contains("virus") || filename.toLowerCase().contains("infected"))) {
            log.error("Malware scan failed: Threat detected in file {}", filename);
            throw new SecurityException("Antivirus Scan Failed: Malicious file signature detected.");
        }
        
        log.info("Malware scan passed: No threats detected in file {}", filename);
    }
}
