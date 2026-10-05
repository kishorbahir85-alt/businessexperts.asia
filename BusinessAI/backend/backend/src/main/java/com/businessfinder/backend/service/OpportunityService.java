package com.businessfinder.backend.service;

import com.businessfinder.backend.dto.AnalyzeRequest;
import com.businessfinder.backend.entity.Opportunity;
import com.businessfinder.backend.entity.User;
import com.businessfinder.backend.repository.OpportunityRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

import static org.springframework.http.HttpStatus.BAD_GATEWAY;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class OpportunityService {

    private final OpportunityRepository opportunityRepository;
    private final UserService userService;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final String aiServiceUrl;

    public OpportunityService(OpportunityRepository opportunityRepository, UserService userService,
                              RestTemplate restTemplate, ObjectMapper objectMapper,
                              @Value("${app.ai-service.url}") String aiServiceUrl) {
        this.opportunityRepository = opportunityRepository;
        this.userService = userService;
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
        this.aiServiceUrl = aiServiceUrl;
    }

    public List<Opportunity> getHistory(String email) {
        User user = userService.findByEmail(email).orElse(null);
        if (user == null) return List.of();
        return opportunityRepository.findByUserOrderByCreatedAtDesc(user);
    }

    public Opportunity getOpportunity(String email, Long id) {
        Opportunity opportunity = opportunityRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Analysis not found."));
        if (opportunity.getUser() != null && !opportunity.getUser().getEmail().equals(email)) {
            throw new ResponseStatusException(NOT_FOUND, "Analysis not found.");
        }
        return opportunity;
    }

    public void deleteOpportunity(String email, Long id) {
        opportunityRepository.delete(getOpportunity(email, id));
    }

    public void deleteAllHistory(String email) {
        User user = userService.findByEmail(email).orElse(null);
        if (user != null) {
            opportunityRepository.deleteAll(
                    opportunityRepository.findByUserOrderByCreatedAtDesc(user)
            );
        }
    }

    public Map<String, Object> analyzeBusiness(String email, AnalyzeRequest request) {
        Map<String, Object> analysis = requestAnalysis(request);
        analysis.put("business", request.getBusiness().trim());
        analysis.put("location", request.getLocation().trim());
        analysis.put("budget", request.getBudget());

        try {
            User user = getOrCreateUser(email);
            if (user != null) {
                Opportunity opportunity = new Opportunity();
                opportunity.setUser(user);
                opportunity.setBusiness((String) analysis.get("business"));
                opportunity.setLocation((String) analysis.get("location"));
                opportunity.setBudget(request.getBudget());
                opportunity.setScore(numberValue(analysis.get("score")));
                opportunity.setRating(stringValue(analysis.get("rating"), "Unknown"));
                opportunity.setRecommendation(stringValue(analysis.get("recommendation"), "No recommendation returned."));
                opportunity.setAiResponse(toJson(analysis));
                opportunityRepository.save(opportunity);
            }
        } catch (Exception e) {
            // Continue returning analysis even if saving history fails
        }
        return analysis;
    }

    private Map<String, Object> requestAnalysis(AnalyzeRequest request) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    aiServiceUrl + "/analyze", HttpMethod.POST,
                    new HttpEntity<>(request, headers), new ParameterizedTypeReference<>() { });
            if (response.getBody() == null) {
                throw new ResponseStatusException(BAD_GATEWAY, "AI service returned an empty response.");
            }
            return response.getBody();
        } catch (RestClientException exception) {
            throw new ResponseStatusException(BAD_GATEWAY,
                    "AI service is unavailable. Start it on port 8000.", exception);
        }
    }

    private User getOrCreateUser(String email) {
        return userService.findByEmail(email).orElse(null);
    }

    private int numberValue(Object value) {
        return value instanceof Number number ? number.intValue() : 0;
    }

    private String stringValue(Object value, String fallback) {
        return value instanceof String text && !text.isBlank() ? text : fallback;
    }

    private String toJson(Map<String, Object> analysis) {
        try {
            return objectMapper.writeValueAsString(analysis);
        } catch (JsonProcessingException exception) {
            return "{}";
        }
    }
}
