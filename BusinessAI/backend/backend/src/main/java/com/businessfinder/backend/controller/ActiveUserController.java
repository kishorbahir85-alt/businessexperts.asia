package com.businessfinder.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Lightweight in-memory active-user tracker.
 *
 * Each browser tab sends POST /api/active-users/heartbeat every 30 s.
 * Sessions older than 45 s are considered gone.
 * No database required — data resets on server restart which is fine for
 * live "right now" metrics.
 */
@RestController
@RequestMapping("/api/active-users")
public class ActiveUserController {

    // sessionId -> lastSeenEpochMs
    private static final ConcurrentHashMap<String, Long> SESSIONS = new ConcurrentHashMap<>();
    private static final long TTL_MS = 45_000; // 45 seconds

    private static final AtomicLong TOTAL_VISITS = new AtomicLong(0);

    // ── Heartbeat ─────────────────────────────────────────────────────────────

    /**
     * Frontend calls this every 30 s with a stable sessionId (tab-scoped UUID).
     * Body: { "sessionId": "...", "page": "/", "userEmail": "anon" }
     */
    @PostMapping("/heartbeat")
    public ResponseEntity<Map<String, Object>> heartbeat(@RequestBody Map<String, String> body) {
        String sessionId = body.getOrDefault("sessionId", "");
        if (sessionId.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "sessionId required"));
        }

        boolean isNew = !SESSIONS.containsKey(sessionId);
        SESSIONS.put(sessionId, Instant.now().toEpochMilli());

        if (isNew) {
            TOTAL_VISITS.incrementAndGet();
        }

        // Prune stale sessions inline (cheap, O(n) but n is tiny)
        pruneStale();

        return ResponseEntity.ok(Map.of(
                "active", SESSIONS.size(),
                "totalVisits", TOTAL_VISITS.get()
        ));
    }

    // ── Count endpoint ────────────────────────────────────────────────────────

    /**
     * Admin panel polls this every 10 s to show live active users.
     */
    @GetMapping("/count")
    public ResponseEntity<Map<String, Object>> count() {
        pruneStale();
        return ResponseEntity.ok(Map.of(
                "active", SESSIONS.size(),
                "totalVisits", TOTAL_VISITS.get()
        ));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private void pruneStale() {
        long cutoff = Instant.now().toEpochMilli() - TTL_MS;
        SESSIONS.entrySet().removeIf(e -> e.getValue() < cutoff);
    }
}
