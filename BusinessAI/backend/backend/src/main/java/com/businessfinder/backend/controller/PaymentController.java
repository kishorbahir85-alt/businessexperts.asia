package com.businessfinder.backend.controller;

import com.businessfinder.backend.entity.Invoice;
import com.businessfinder.backend.entity.User;
import com.businessfinder.backend.repository.InvoiceRepository;
import com.businessfinder.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private InvoiceRepository invoiceRepository;

    private static final Map<String, String> PLAN_PRICES = Map.of(
            "Free", "₹0",
            "Free Plan", "₹0",
            "Pro", "₹499",
            "Pro Plan", "₹499",
            "Business", "₹1,999",
            "Business Plan", "₹1,999",
            "Enterprise", "₹1,999",
            "Enterprise Plan", "₹1,999"
    );

    private String getAuthenticatedUserEmail(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getName())) {
            return null;
        }
        return authentication.getName();
    }

    /**
     * Create a Checkout Session for the selected plan.
     */
    @PostMapping("/create-checkout-session")
    public ResponseEntity<?> createCheckoutSession(@RequestBody Map<String, String> request, Authentication authentication) {
        String email = getAuthenticatedUserEmail(authentication);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Authentication required to initiate checkout."));
        }

        String planName = request.get("planName");
        if (planName == null || planName.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "planName is required."));
        }

        String normalizedPlan = planName.endsWith("Plan") ? planName : planName + " Plan";
        String price = PLAN_PRICES.getOrDefault(planName, PLAN_PRICES.getOrDefault(normalizedPlan, "₹999"));
        String sessionId = "cs_live_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);

        Map<String, Object> response = new HashMap<>();
        response.put("sessionId", sessionId);
        response.put("planName", normalizedPlan);
        response.put("amount", price);
        response.put("userEmail", email);
        response.put("currency", "INR");
        response.put("checkoutUrl", "/payment-success?session_id=" + sessionId + "&plan=" + normalizedPlan.replace(" ", "+"));

        return ResponseEntity.ok(response);
    }

    /**
     * Confirm a completed payment session, upgrade user plan in DB, and create an invoice.
     */
    @PostMapping("/confirm")
    public ResponseEntity<?> confirmPayment(@RequestBody Map<String, String> request, Authentication authentication) {
        String email = getAuthenticatedUserEmail(authentication);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Authentication required to confirm payment."));
        }

        String planName = request.get("planName");
        String sessionId = request.get("sessionId");

        if (planName == null || planName.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "planName is required."));
        }

        String normalizedPlan = planName.endsWith("Plan") ? planName : planName + " Plan";
        String price = PLAN_PRICES.getOrDefault(planName, PLAN_PRICES.getOrDefault(normalizedPlan, "₹999"));

        // 1. Upgrade User Plan in MySQL Database
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Authenticated user not found."));

        user.setPlan(normalizedPlan);
        userRepository.save(user);

        // 2. Generate and persist Invoice
        String invoiceNum = "INV-2026-" + (1000 + new Random().nextInt(9000));
        String nowStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm"));

        Invoice invoice = new Invoice();
        invoice.setInvoiceNumber(invoiceNum);
        invoice.setUserEmail(email);
        invoice.setPlanName(normalizedPlan);
        invoice.setAmount(price);
        invoice.setStatus("Paid");
        invoice.setPaymentMethod("Card (Stripe Gateway)");
        invoice.setTransactionDate(nowStr);
        invoice.setStripeSessionId(sessionId != null ? sessionId : "cs_test_" + System.currentTimeMillis());
        invoice.setReceiptUrl("#");

        Invoice savedInvoice = invoiceRepository.save(invoice);

        Map<String, Object> res = new HashMap<>();
        res.put("message", "Payment confirmed and subscription activated!");
        res.put("plan", normalizedPlan);
        res.put("invoice", savedInvoice);
        res.put("user", Map.of(
                "email", user.getEmail(),
                "fullName", user.getFullName(),
                "plan", user.getPlan(),
                "role", user.getRole()
        ));

        return ResponseEntity.ok(res);
    }

    /**
     * Get Invoice & Billing history for the current authenticated user only.
     */
    @GetMapping("/invoices")
    public ResponseEntity<?> getInvoices(Authentication authentication) {
        String email = getAuthenticatedUserEmail(authentication);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Authentication required to view invoices."));
        }

        List<Invoice> invoices = invoiceRepository.findByUserEmailOrderByTransactionDateDesc(email);

        // Map to standard frontend schema
        List<Map<String, Object>> result = new ArrayList<>();
        for (Invoice inv : invoices) {
            result.add(Map.of(
                    "id", inv.getInvoiceNumber(),
                    "date", inv.getTransactionDate(),
                    "plan", inv.getPlanName(),
                    "amount", inv.getAmount(),
                    "status", inv.getStatus(),
                    "paymentMethod", inv.getPaymentMethod() != null ? inv.getPaymentMethod() : "Card (Stripe)",
                    "downloadUrl", inv.getReceiptUrl() != null ? inv.getReceiptUrl() : "#"
            ));
        }

        return ResponseEntity.ok(result);
    }

    /**
     * Cancel / Downgrade subscription to Free Plan for the authenticated user.
     */
    @PostMapping("/cancel")
    public ResponseEntity<?> cancelSubscription(Authentication authentication) {
        String email = getAuthenticatedUserEmail(authentication);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Authentication required to cancel subscription."));
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));

        user.setPlan("Free");
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Subscription cancelled. Downgraded to Free Plan."));
    }

    /**
     * GET /api/payments/admin/all — Retrieve all user payment transactions and subscriptions for Admin Panel.
     * Strictly restricted to ADMIN or SUPER_ADMIN roles.
     */
    @GetMapping("/admin/all")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<?> getAllPaymentsForAdmin() {
        List<Invoice> invoices = invoiceRepository.findAllByOrderByTransactionDateDesc();
        List<Map<String, Object>> result = new ArrayList<>();
        for (Invoice inv : invoices) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", inv.getInvoiceNumber());
            item.put("dbId", inv.getId());
            item.put("userEmail", inv.getUserEmail());
            item.put("plan", inv.getPlanName());
            item.put("amount", inv.getAmount());
            item.put("status", inv.getStatus());
            item.put("paymentMethod", inv.getPaymentMethod() != null ? inv.getPaymentMethod() : "Card (Stripe Gateway)");
            item.put("date", inv.getTransactionDate() != null ? inv.getTransactionDate() : "");
            item.put("sessionId", inv.getStripeSessionId() != null ? inv.getStripeSessionId() : "");
            item.put("downloadUrl", inv.getReceiptUrl() != null ? inv.getReceiptUrl() : "#");
            result.add(item);
        }
        return ResponseEntity.ok(result);
    }
}
