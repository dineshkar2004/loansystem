package com.loan.application.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Map;

@Service
@Slf4j
public class CreditEngineServiceImpl implements CreditEngineService {

    @Value("${app.mock.credit-bureau.url}")
    private String creditBureauUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    @Override
    public int getCreditScore(String panNumber) {
        try {
            String url = UriComponentsBuilder.fromHttpUrl(creditBureauUrl)
                    .queryParam("panNumber", panNumber)
                    .toUriString();
            
            log.info("Calling Mock Credit Bureau at: {}", url);
            
            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);
            
            if (response != null && response.containsKey("creditScore")) {
                int score = (Integer) response.get("creditScore");
                log.info("Credit score received for PAN {}: {}", panNumber, score);
                return score;
            }
        } catch (Exception e) {
            log.error("Failed to query credit bureau, falling back to basic evaluation.", e);
        }
        
        return 600;
    }
}
