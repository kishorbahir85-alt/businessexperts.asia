package com.businessfinder.backend.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Component
public class RateLimitingFilter extends OncePerRequestFilter {

    private final int MAX_REQUESTS_PER_MINUTE = 10;
    
    // Stores the IP and a RequestInfo object (count and timestamp)
    private final ConcurrentHashMap<String, RequestInfo> requestCounts = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String uri = request.getRequestURI();
        // Only rate limit brute-forceable public endpoints, NEVER /me or session verifications
        boolean isSensitiveAuthEndpoint = uri.equals("/api/auth/login")
                || uri.equals("/api/auth/admin-login")
                || uri.equals("/api/auth/super-admin-login")
                || uri.equals("/api/auth/register")
                || uri.equals("/api/auth/forgot-password")
                || uri.equals("/api/auth/reset-password");

        if (isSensitiveAuthEndpoint) {
            String clientIp = getClientIP(request);
            
            RequestInfo info = requestCounts.compute(clientIp, (key, val) -> {
                long currentTime = System.currentTimeMillis();
                if (val == null || currentTime - val.timestamp > TimeUnit.MINUTES.toMillis(1)) {
                    return new RequestInfo(1, currentTime); // Reset after 1 minute
                }
                val.count++;
                return val;
            });

            if (info.count > MAX_REQUESTS_PER_MINUTE) {
                response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
                response.setContentType("application/json");
                response.getWriter().write("{\"status\":429,\"error\":\"Too Many Requests\",\"message\":\"Rate limit exceeded. Please wait a moment before retrying.\"}");
                return; // Block request
            }
        }

        // Memory hygiene: Evict expired entries if table grows large
        if (requestCounts.size() > 5000) {
            long now = System.currentTimeMillis();
            requestCounts.entrySet().removeIf(e -> (now - e.getValue().timestamp) > TimeUnit.MINUTES.toMillis(2));
        }

        filterChain.doFilter(request, response);
    }

    private String getClientIP(HttpServletRequest request) {
        String xfHeader = request.getHeader("X-Forwarded-For");
        if (xfHeader == null || xfHeader.isEmpty()) {
            return request.getRemoteAddr();
        }
        return xfHeader.split(",")[0];
    }

    private static class RequestInfo {
        int count;
        long timestamp;

        RequestInfo(int count, long timestamp) {
            this.count = count;
            this.timestamp = timestamp;
        }
    }
}
