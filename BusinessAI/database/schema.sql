-- ========================================================
-- Business Opportunity Finder V2 - Pure MySQL Database Schema
-- Database Target: MySQL 8.0+ / MariaDB
-- Database Name: business_opportunity_finder
-- ========================================================

CREATE DATABASE IF NOT EXISTS business_opportunity_finder
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE business_opportunity_finder;

-- Disable Foreign Key Checks for smooth table creation
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS prompts;
DROP TABLE IF EXISTS chat_messages;
DROP TABLE IF EXISTS chats;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS subscriptions;
DROP TABLE IF EXISTS saved_reports;
DROP TABLE IF EXISTS reports;
DROP TABLE IF EXISTS government_schemes;
DROP TABLE IF EXISTS competitors;
DROP TABLE IF EXISTS market_data;
DROP TABLE IF EXISTS businesses;
DROP TABLE IF EXISTS cities;
DROP TABLE IF EXISTS industries;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS permissions;
DROP TABLE IF EXISTS roles;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Roles Table
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    scope VARCHAR(50) NOT NULL DEFAULT 'user',
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Permissions Table
CREATE TABLE permissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role_id INT NOT NULL,
    module VARCHAR(50) NOT NULL,
    can_read BOOLEAN DEFAULT TRUE,
    can_write BOOLEAN DEFAULT FALSE,
    can_delete BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Users Table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role_id INT DEFAULT 1,
    plan_id VARCHAR(50) DEFAULT 'free',
    status VARCHAR(20) DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Industries Table
CREATE TABLE industries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    parent_id INT DEFAULT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Cities Table
CREATE TABLE cities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    state VARCHAR(100) NOT NULL,
    cost_index DECIMAL(4,2) DEFAULT 1.00,
    population INT DEFAULT 500000,
    demand_score INT DEFAULT 75,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Businesses Catalog Table
CREATE TABLE businesses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    industry_id INT DEFAULT NULL,
    description TEXT,
    investment INT NOT NULL DEFAULT 500000,
    revenue_multiplier DECIMAL(5,2) DEFAULT 2.00,
    expense_ratio DECIMAL(5,2) DEFAULT 0.65,
    demand ENUM('Low', 'Medium', 'High') DEFAULT 'High',
    competition ENUM('Low', 'Medium', 'High') DEFAULT 'Medium',
    risk ENUM('Low', 'Medium', 'High') DEFAULT 'Low',
    related_businesses TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (industry_id) REFERENCES industries(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. Market Data Table
CREATE TABLE market_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    industry_id INT NOT NULL,
    city_id INT NOT NULL,
    demand_index INT DEFAULT 80,
    growth_rate DECIMAL(4,2) DEFAULT 12.5,
    avg_price INT DEFAULT 500,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (industry_id) REFERENCES industries(id),
    FOREIGN KEY (city_id) REFERENCES cities(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. Competitors Records Table
CREATE TABLE competitors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    industry_id INT NOT NULL,
    city_id INT NOT NULL,
    market_share_estimate DECIMAL(4,2) DEFAULT 15.0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (industry_id) REFERENCES industries(id),
    FOREIGN KEY (city_id) REFERENCES cities(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9. Government Schemes Table
CREATE TABLE government_schemes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    max_subsidy_amount INT DEFAULT 200000,
    eligibility_criteria TEXT,
    link VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 10. AI Reports Table
CREATE TABLE reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    business_name VARCHAR(100) NOT NULL,
    location VARCHAR(100) NOT NULL,
    budget INT NOT NULL,
    score INT NOT NULL,
    rating VARCHAR(50),
    report_json JSON,
    pdf_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 11. Saved Reports Table
CREATE TABLE saved_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    report_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 12. Subscriptions Table
CREATE TABLE subscriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    plan_type VARCHAR(50) NOT NULL DEFAULT 'free',
    status VARCHAR(20) DEFAULT 'ACTIVE',
    renews_at TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 13. Payments Log Table
CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    subscription_id INT DEFAULT NULL,
    amount INT NOT NULL,
    status VARCHAR(20) DEFAULT 'SUCCESS',
    gateway_ref VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 14. Notifications Table
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    type VARCHAR(50) DEFAULT 'SYSTEM',
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    read_at TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 15. AI Chat Sessions Table
CREATE TABLE chats (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    report_id INT DEFAULT NULL,
    session_title VARCHAR(150) DEFAULT 'AI Mentor Discussion',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 16. AI Chat Messages Table
CREATE TABLE chat_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    chat_id INT NOT NULL,
    sender ENUM('user', 'ai') NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 17. Prompt Library Table
CREATE TABLE prompts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    version INT DEFAULT 1,
    template TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 18. Audit Logs Table
CREATE TABLE audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    actor_id INT NOT NULL,
    action VARCHAR(100) NOT NULL,
    target_table VARCHAR(50),
    target_id INT,
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========================================================
-- MYSQL MASTER SEED DATA
-- ========================================================

INSERT INTO roles (id, name, scope, description) VALUES
(1, 'USER', 'user', 'Standard registered end user'),
(2, 'ADMIN', 'admin', 'Content and data manager'),
(3, 'SUPER_ADMIN', 'super_admin', 'System platform administrator');

INSERT INTO industries (id, name, description) VALUES
(1, 'Food & Beverage', 'Restaurants, cafes, bakeries, tea stalls, and fast food'),
(2, 'Retail & Commerce', 'Grocery stores, clothing, electronics, and stationery'),
(3, 'Services & Repair', 'Salons, vehicle repair, electronics repair, and laundry'),
(4, 'Health & Wellness', 'Gyms, pharmacies, and clinics');

INSERT INTO cities (id, name, state, cost_index, population, demand_score) VALUES
(1, 'Mumbai', 'Maharashtra', 1.35, 12500000, 95),
(2, 'Pune', 'Maharashtra', 1.10, 3100000, 88),
(3, 'Bangalore', 'Karnataka', 1.25, 8400000, 92),
(4, 'Delhi', 'Delhi', 1.30, 11000000, 94),
(5, 'Hyderabad', 'Telangana', 1.15, 6800000, 89);

INSERT INTO businesses (id, name, industry_id, description, investment, revenue_multiplier, expense_ratio, demand, competition, risk, related_businesses) VALUES
(1, 'Tea Stall', 1, 'Small tea and snacks business', 100000, 1.80, 0.60, 'High', 'Medium', 'Low', 'Coffee Shop,Bakery'),
(2, 'Coffee Shop', 1, 'Cafe serving specialty coffee and beverages', 500000, 2.20, 0.65, 'High', 'High', 'Medium', 'Tea Stall,Bakery'),
(3, 'Bakery', 1, 'Bakery and confectionery business', 700000, 2.50, 0.70, 'Medium', 'Medium', 'Medium', 'Tea Stall,Coffee Shop');

INSERT INTO government_schemes (id, title, description, max_subsidy_amount, eligibility_criteria, link) VALUES
(1, 'PMEGP (Prime Minister Employment Generation Programme)', 'Credit linked subsidy scheme for micro-enterprises in manufacturing and services.', 2500000, 'Individual above 18 years, minimum VIII pass for projects above Rs 10 Lakh.', 'https://kviconline.gov.in'),
(2, 'MUDRA Yojana (Kishor / Tarun Loan)', 'Collateral free loan scheme for small businesses and micro enterprises.', 1000000, 'Non-farm small business enterprises with business plan.', 'https://mudra.org.in'),
(3, 'Stand-Up India Scheme', 'Bank loans between 10 lakh and 1 Crore to SC/ST or Women borrowers for greenfield enterprise.', 10000000, 'Women or SC/ST entrepreneurs setup of new enterprise.', 'https://standupmitra.in');

INSERT INTO prompts (id, name, version, template, is_active) VALUES
(1, 'FeasibilityReportPrompt', 1, 'Generate SWOT, ROI, Risk breakdown and Action plan for {business} in {location} with budget ₹{budget}.', TRUE),
(2, 'AIMentorChatPrompt', 1, 'You are an AI Business Mentor assisting an entrepreneur analyzing a report for {business}. Provide practical advice.', TRUE);
