package com.businessfinder.backend.service;

import com.businessfinder.backend.dto.BusinessFinderRequest;
import com.businessfinder.backend.entity.Opportunity;
import com.businessfinder.backend.entity.User;
import com.businessfinder.backend.repository.OpportunityRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class BusinessFinderService {

    @Value("${app.ai-service.url:http://localhost:8000}")
    private String aiServiceBaseUrl;

    private final RestTemplate restTemplate;
    private final OpportunityRepository opportunityRepository;
    private final UserService userService;
    private final ObjectMapper objectMapper;

    public BusinessFinderService(
            RestTemplate restTemplate,
            OpportunityRepository opportunityRepository,
            UserService userService,
            ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.opportunityRepository = opportunityRepository;
        this.userService = userService;
        this.objectMapper = objectMapper;
    }

    public Map<String, Object> findBusinesses(
            BusinessFinderRequest request, String email) {

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        String endpointUrl = (aiServiceBaseUrl.endsWith("/") ? aiServiceBaseUrl.substring(0, aiServiceBaseUrl.length() - 1) : aiServiceBaseUrl) + "/find-businesses";

        ResponseEntity<Map> response = restTemplate.exchange(
                endpointUrl,
                HttpMethod.POST,
                new HttpEntity<>(request, headers),
                Map.class
        );

        Map<String, Object> result = response.getBody();

      if (result != null && request.isSaveToHistory()) {
    saveRecommendations(result, request, email);
}

        return result;
    }

    private void saveRecommendations(
            Map<String, Object> result,
            BusinessFinderRequest request,
            String email) {

        User user = userService.findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(NOT_FOUND, "User not found."));

        Object results = result.get("businesses");

        if (!(results instanceof List<?> businesses)) {
            return;
        }

        for (Object item : businesses) {
            if (!(item instanceof Map<?, ?> business)) {
                continue;
            }

            String name = text(business.get("name"), "Business recommendation");
            int investment = number(business.get("investment"), request.getBudget());
            int score = number(business.get("score"), 0);
            String demand = text(business.get("demand"), "Medium");
            String competition = text(business.get("competition"), "Medium");
            String risk = text(business.get("risk"), "Medium");
            int monthlyRevenue = number(business.get("estimated_monthly_revenue"), 0);
            int monthlyProfit = number(business.get("estimated_monthly_profit"), 0);
            int annualProfit = number(business.get("estimated_annual_profit"), 0);
            String roi = text(business.get("estimated_roi"), "0%");
            String growth = text(business.get("growth_potential"), "Medium");

            String recommendation = name + " is recommended for "
                    + request.getLocation() + ". Estimated investment is ₹"
                    + investment + "; estimated monthly profit is ₹" + monthlyProfit
                    + ". Demand is " + demand.toLowerCase()
                    + ", competition is " + competition.toLowerCase()
                    + ", and risk is " + risk.toLowerCase() + ".";

            Map<String, Object> details = new HashMap<>();
            details.put("business", name);
            details.put("location", request.getLocation());
            details.put("score", score);
            details.put("rating", rating(score));
            details.put("estimated_monthly_revenue", monthlyRevenue);
            details.put("estimated_monthly_profit", monthlyProfit);
            details.put("estimated_annual_profit", annualProfit);
            details.put("estimated_roi", roi);
            details.put("growth_potential", growth);
            details.put("budget_analysis", Map.of(
                    "message", "Estimated investment: ₹" + investment + "."
            ));
            details.put("demand_analysis", Map.of(
                    "message", "Market demand is " + demand.toLowerCase() + "."
            ));
            details.put("competition_analysis", Map.of(
                    "message", "Competition is " + competition.toLowerCase() + "."
            ));
            details.put("risk_analysis", Map.of(
                    "message", "Business risk is " + risk.toLowerCase() + "."
            ));
            details.put("recommendation", recommendation);

            Opportunity opportunity = new Opportunity();
            opportunity.setUser(user);
            opportunity.setBusiness(name);
            opportunity.setLocation(request.getLocation());
            opportunity.setBudget(investment);
            opportunity.setScore(score);
            opportunity.setRating(rating(score));
            opportunity.setRecommendation(recommendation);
            opportunity.setAiResponse(toJson(details));

            opportunityRepository.save(opportunity);
        }
    }

    private int number(Object value, int fallback) {
        return value instanceof Number number ? number.intValue() : fallback;
    }

    private String text(Object value, String fallback) {
        return value instanceof String valueText && !valueText.isBlank()
                ? valueText : fallback;
    }

    private String rating(int score) {
        if (score >= 81) return "Excellent";
        if (score >= 61) return "Good";
        if (score >= 41) return "Average";
        if (score >= 21) return "Poor";
        return "Very Poor";
    }

    private String toJson(Map<String, Object> details) {
        try {
            return objectMapper.writeValueAsString(details);
        } catch (JsonProcessingException exception) {
            return "{}";
        }
    }
}