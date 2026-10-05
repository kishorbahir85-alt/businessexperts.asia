package com.businessfinder.backend.controller;

import com.businessfinder.backend.dto.BusinessFinderRequest;
import com.businessfinder.backend.service.BusinessFinderService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/business-finder")
public class BusinessFinderController {

    private final BusinessFinderService businessFinderService;

    public BusinessFinderController(BusinessFinderService businessFinderService) {
        this.businessFinderService = businessFinderService;
    }

    @PostMapping("/find")
    public Map<String, Object> findBusinesses(
            Authentication authentication,
            @RequestBody BusinessFinderRequest request) {

        return businessFinderService.findBusinesses(request, authentication.getName());
    }
}