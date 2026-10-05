package com.businessfinder.backend.config;

import com.businessfinder.backend.service.SiteContentService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

/**
 * Startup pe landing page content seed karta hai.
 * Maujooda content ko haath nahi lagata — sirf missing sections banata hai.
 */
@Component
@Order(2)
public class ContentSeeder implements CommandLineRunner {

    private final SiteContentService service;

    public ContentSeeder(SiteContentService service) {
        this.service = service;
    }

    @Override
    public void run(String... args) {
        service.seedMissingSections();
    }
}
