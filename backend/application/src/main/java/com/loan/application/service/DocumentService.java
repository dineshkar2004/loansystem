package com.loan.application.service;

import com.loan.application.model.Document;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface DocumentService {
    Document uploadDocument(Long applicationId, Document.DocumentType documentType, MultipartFile file);
    byte[] getDocumentContent(Long documentId);
    List<Document> getDocumentsForApplication(Long applicationId);
    Document getDocument(Long documentId);
}
