package com.businessfinder.backend.dto;

public class BusinessFinderRequest {

    private String location;
    private int budget;
    private String interest;
    private String experience;
private boolean saveToHistory;

public boolean isSaveToHistory() {
    return saveToHistory;
}

public void setSaveToHistory(boolean saveToHistory) {
    this.saveToHistory = saveToHistory;
}
    public BusinessFinderRequest() {
    }

    public BusinessFinderRequest(String location, int budget, String interest, String experience) {
        this.location = location;
        this.budget = budget;
        this.interest = interest;
        this.experience = experience;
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

    public String getInterest() {
        return interest;
    }

    public void setInterest(String interest) {
        this.interest = interest;
    }

    public String getExperience() {
        return experience;
    }

    public void setExperience(String experience) {
        this.experience = experience;
    }
}

