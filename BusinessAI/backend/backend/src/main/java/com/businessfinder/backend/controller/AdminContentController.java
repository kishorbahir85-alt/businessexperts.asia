package com.businessfinder.backend.controller;

import com.businessfinder.backend.service.SiteContentService;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

/**
 * Admin content API.
 *
 * `/api/admin/**` SecurityConfig me ADMIN / SUPER_ADMIN ke liye locked hai,
 * to yahan alag se role check karne ki zaroorat nahi.
 */
@RestController
@RequestMapping("/api/admin/content")
public class AdminContentController {

    private final SiteContentService service;

    public AdminContentController(SiteContentService service) {
        this.service = service;
    }

    /** Admin panel ko editing ke liye poora content chahiye. */
    @GetMapping
    public ResponseEntity<Map<String, JsonNode>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    /** Ek section save karo. */
    @PutMapping("/{key}")
    public ResponseEntity<JsonNode> save(
            @PathVariable String key,
            @RequestBody JsonNode payload,
            Authentication authentication) {

        if (payload == null || payload.isNull()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Content body is empty.");
        }

        try {
            String actor = authentication != null ? authentication.getName() : "unknown";
            return ResponseEntity.ok(service.save(key, payload, actor));
        } catch (Exception e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Could not save content: " + e.getMessage());
        }
    }

    /** Ek section ko default pe wapas le jao. */
    @PostMapping("/{key}/reset")
    public ResponseEntity<JsonNode> reset(
            @PathVariable String key,
            Authentication authentication) {

        try {
            String actor = authentication != null ? authentication.getName() : "unknown";
            JsonNode restored = service.reset(key, actor);

            if (restored == null) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "No default available for section: " + key);
            }

            return ResponseEntity.ok(restored);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR, "Reset failed: " + e.getMessage());
        }
    }
}
