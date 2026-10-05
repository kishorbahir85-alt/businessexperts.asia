package com.businessfinder.backend.service;

import com.businessfinder.backend.entity.SiteContent;
import com.businessfinder.backend.repository.SiteContentRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Landing page content ka read/write.
 *
 * Defaults `src/main/resources/default-content.json` me hain. Startup pe jo
 * section database me nahi hai, wo default se seed ho jata hai — isliye naya
 * section add karna sirf JSON file me entry daalne jitna hai.
 */
@Service
public class SiteContentService {

    private static final Logger log = LoggerFactory.getLogger(SiteContentService.class);

    private final SiteContentRepository repository;
    private final ObjectMapper mapper = new ObjectMapper();

    public SiteContentService(SiteContentRepository repository) {
        this.repository = repository;
    }

    /** Saare sections ek map me — frontend ek hi call me sab le leta hai. */
    public Map<String, JsonNode> getAll() {
        Map<String, JsonNode> result = new LinkedHashMap<>();

        for (SiteContent row : repository.findAll()) {
            try {
                result.put(row.getSectionKey(), mapper.readTree(row.getContent()));
            } catch (Exception e) {
                log.warn("Section '{}' ka JSON parse nahi hua, skip kiya.", row.getSectionKey());
            }
        }

        return result;
    }

    public JsonNode getSection(String key) {
        return repository.findBySectionKey(key)
                .map(row -> {
                    try {
                        return mapper.readTree(row.getContent());
                    } catch (Exception e) {
                        return null;
                    }
                })
                .orElse(null);
    }

    /** Admin se aaya content save karo. Invalid JSON reject hota hai. */
    public JsonNode save(String key, JsonNode payload, String updatedBy) throws Exception {

        String json = mapper.writerWithDefaultPrettyPrinter().writeValueAsString(payload);

        SiteContent row = repository.findBySectionKey(key)
                .orElseGet(() -> new SiteContent(key, "{}"));

        row.setSectionKey(key);
        row.setContent(json);
        row.setUpdatedBy(updatedBy);

        repository.save(row);
        log.info("Content section '{}' updated by {}.", key, updatedBy);

        return payload;
    }

    /** Ek section ko default pe wapas le jao. */
    public JsonNode reset(String key, String updatedBy) throws Exception {
        JsonNode defaults = loadDefaults();

        if (defaults == null || !defaults.has(key)) {
            return null;
        }

        return save(key, defaults.get(key), updatedBy);
    }

    /**
     * Startup pe missing sections seed karo. Maujooda content overwrite
     * NAHI hota — admin ke changes safe rehte hain.
     */
    public void seedMissingSections() {
        JsonNode defaults = loadDefaults();

        if (defaults == null) {
            log.warn("default-content.json nahi mila — seeding skip.");
            return;
        }

        int created = 0;
        Iterator<String> keys = defaults.fieldNames();

        while (keys.hasNext()) {
            String key = keys.next();

            if (repository.existsBySectionKey(key)) {
                continue;
            }

            try {
                String json = mapper.writerWithDefaultPrettyPrinter()
                        .writeValueAsString(defaults.get(key));
                SiteContent row = new SiteContent(key, json);
                row.setUpdatedBy("system-seed");
                repository.save(row);
                created++;
            } catch (Exception e) {
                log.warn("Section '{}' seed nahi ho paya: {}", key, e.getMessage());
            }
        }

        log.info("Content seeding complete — {} new section(s) created.", created);
    }

    private JsonNode loadDefaults() {
        try (InputStream in = new ClassPathResource("default-content.json").getInputStream()) {
            return mapper.readTree(in);
        } catch (Exception e) {
            log.warn("default-content.json load nahi hua: {}", e.getMessage());
            return null;
        }
    }
}
