package com.loan.application.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Random;

@RestController
@RequestMapping("/api/mock/credit-bureau")
public class MockBureauController {

    private final Random random = new Random();

    @GetMapping
    public ResponseEntity<?> getCreditScore(@RequestParam String panNumber) {
        if (panNumber == null || panNumber.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "PAN number is required"));
        }
        
        char firstChar = panNumber.toUpperCase().trim().charAt(0);
        int score;
        if (firstChar == 'A') {
            score = 780;
        } else if (firstChar == 'F') {
            score = 520;
        } else if (firstChar == 'M') {
            score = 630;
        } else {
            score = 400 + random.nextInt(450);
        }

        return ResponseEntity.ok(Map.of(
                "panNumber", panNumber,
                "creditScore", score,
                "provider", "Mock Credit Bureau Ltd",
                "timestamp", System.currentTimeMillis()
        ));
    }
}
