package com.businessfinder.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Landing page ka editable content.
 *
 * Har row ek section hai (hero, pricing, faq...). `content` column me us
 * section ka poora JSON rehta hai, isliye naya field add karne ke liye
 * database migration nahi chahiye — sirf JSON badlo.
 */
@Entity
@Table(name = "site_content")
public class SiteContent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** hero, howItWorks, pricing, faq, footer ... */
    @Column(name = "section_key", nullable = false, unique = true, length = 64)
    private String sectionKey;

    @Lob
    @Column(name = "content", nullable = false, columnDefinition = "LONGTEXT")
    private String content;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "updated_by", length = 160)
    private String updatedBy;

    public SiteContent() {
    }

    public SiteContent(String sectionKey, String content) {
        this.sectionKey = sectionKey;
        this.content = content;
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    @PrePersist
    public void touch() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getSectionKey() {
        return sectionKey;
    }

    public void setSectionKey(String sectionKey) {
        this.sectionKey = sectionKey;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public String getUpdatedBy() {
        return updatedBy;
    }

    public void setUpdatedBy(String updatedBy) {
        this.updatedBy = updatedBy;
    }
}
