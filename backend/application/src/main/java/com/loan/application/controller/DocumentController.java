package com.loan.application.controller;

import com.loan.application.model.Document;
import com.loan.application.service.DocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentService documentService;

    @PostMapping("/upload")
    public ResponseEntity<Document> uploadDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam("applicationId") Long applicationId,
            @RequestParam("documentType") String documentType
    ) {
        Document.DocumentType docType = Document.DocumentType.valueOf(documentType.toUpperCase().trim());
        return ResponseEntity.ok(documentService.uploadDocument(applicationId, docType, file));
    }

    @GetMapping("/{id}/content")
    public ResponseEntity<byte[]> getDocumentContent(@PathVariable Long id) {
        Document document = documentService.getDocument(id);
        byte[] content = documentService.getDocumentContent(id);
        
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(document.getFileType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + document.getFileName() + "\"")
                .body(content);
    }

    @GetMapping("/application/{applicationId}")
    public ResponseEntity<List<Document>> getDocumentsForApplication(@PathVariable Long applicationId) {
        return ResponseEntity.ok(documentService.getDocumentsForApplication(applicationId));
    }
}
