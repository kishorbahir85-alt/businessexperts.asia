package com.businessfinder.backend.controller;

import com.businessfinder.backend.service.SiteContentService;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

/**
 * Public content API — landing page yahi se apna content leta hai.
 * Koi auth nahi, sirf read.
 */
@RestController
@RequestMapping("/api/content")
public class ContentController {

    private final SiteContentService service;

    public ContentController(SiteContentService service) {
        this.service = service;
    }

    /** Saare sections ek hi call me. */
    @GetMapping
    public ResponseEntity<Map<String, JsonNode>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    /** Ek section — jab sirf ek hissa chahiye. */
    @GetMapping("/{key}")
    public ResponseEntity<JsonNode> getSection(@PathVariable String key) {
        JsonNode node = service.getSection(key);

        if (node == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Section not found: " + key);
        }

        return ResponseEntity.ok(node);
    }
}
