package com.businessfinder.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public class AnalyzeRequest {

    @NotBlank
    private String business;

    @NotBlank
    private String location;

    @Positive
    private int budget;

    public AnalyzeRequest() {
    }

    public AnalyzeRequest(String business, String location, int budget) {
        this.business = business;
        this.location = location;
        this.budget = budget;
    }

    public String getBusiness() {
        return business;
    }

    public void setBusiness(String business) {
        this.business = business;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public int getBudget() {
        return budget;
    }

    public void setBudget(int budget) {
        this.budget = budget;
    }
}
