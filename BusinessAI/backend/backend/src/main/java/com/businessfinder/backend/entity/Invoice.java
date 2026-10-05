package com.businessfinder.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "invoices")
public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String invoiceNumber; // e.g. INV-2026-0819

    @Column(nullable = false)
    private String userEmail;

    @Column(nullable = false)
    private String planName; // Starter Plan, Pro Plan, Enterprise

    @Column(nullable = false)
    private String amount; // ₹999, ₹2,499

    @Column(nullable = false)
    private String status = "Paid"; // Paid, Pending, Refunded

    @Column
    private String paymentMethod = "Card (Stripe)";

    @Column
    private String transactionDate;

    @Column
    private String stripeSessionId;

    @Column
    private String receiptUrl;

    public Invoice() {
    }

    public Invoice(String invoiceNumber, String userEmail, String planName, String amount, String status, String transactionDate) {
        this.invoiceNumber = invoiceNumber;
        this.userEmail = userEmail;
        this.planName = planName;
        this.amount = amount;
        this.status = status;
        this.transactionDate = transactionDate;
    }

    public Long getId() {
        return id;
    }

    public String getInvoiceNumber() {
        return invoiceNumber;
    }

    public void setInvoiceNumber(String invoiceNumber) {
        this.invoiceNumber = invoiceNumber;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public String getPlanName() {
        return planName;
    }

    public void setPlanName(String planName) {
        this.planName = planName;
    }

    public String getAmount() {
        return amount;
    }

    public void setAmount(String amount) {
        this.amount = amount;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getTransactionDate() {
        return transactionDate;
    }

    public void setTransactionDate(String transactionDate) {
        this.transactionDate = transactionDate;
    }

    public String getStripeSessionId() {
        return stripeSessionId;
    }

    public void setStripeSessionId(String stripeSessionId) {
        this.stripeSessionId = stripeSessionId;
    }

    public String getReceiptUrl() {
        return receiptUrl;
    }

    public void setReceiptUrl(String receiptUrl) {
        this.receiptUrl = receiptUrl;
    }
}
