package com.businessfinder.backend.model;

public class BusinessRequest {

    private String business;
    private String location;
    private int budget;

    public BusinessRequest() {
    }

    public BusinessRequest(String business, String location, int budget) {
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