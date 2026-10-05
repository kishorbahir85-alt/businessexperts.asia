package com.businessfinder.backend.controller;

import com.businessfinder.backend.dto.AnalyzeRequest;
import com.businessfinder.backend.entity.Opportunity;
import com.businessfinder.backend.service.OpportunityService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collections;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/opportunities")
public class OpportunityController {

    private final OpportunityService opportunityService;

    public OpportunityController(OpportunityService opportunityService) {
        this.opportunityService = opportunityService;
    }

    @GetMapping
    public List<Opportunity> getHistory(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return Collections.emptyList();
        }
        return opportunityService.getHistory(authentication.getName());
    }

    @GetMapping("/{id}")
    public Opportunity getOpportunity(Authentication authentication, @PathVariable Long id) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }
        return opportunityService.getOpportunity(authentication.getName(), id);
    }

    @PostMapping("/analyze")
    public Map<String, Object> analyzeBusiness(
            Authentication authentication,
            @Valid @RequestBody AnalyzeRequest request) {
        String username = (authentication != null && authentication.isAuthenticated()) 
                ? authentication.getName() 
                : "guest@businessai.com";
        return opportunityService.analyzeBusiness(username, request);
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAllOpportunities(Authentication authentication) {
        if (authentication != null && authentication.isAuthenticated()) {
            opportunityService.deleteAllHistory(authentication.getName());
        }
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteOpportunity(Authentication authentication, @PathVariable Long id) {
        if (authentication != null && authentication.isAuthenticated()) {
            opportunityService.deleteOpportunity(authentication.getName(), id);
        }
    }
}
