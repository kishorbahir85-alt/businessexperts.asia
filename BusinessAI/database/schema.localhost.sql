SELECT USER();
SHOW DATABASES;
SELECT 1;
SELECT user, host FROM mysql.user;

SHOW VARIABLES LIKE 'port';
SHOW TABLES;

SELECT VERSION();

ALTER USER 'root'@'localhost' IDENTIFIED BY 'root';
FLUSH PRIVILEGES;

SELECT user, host, plugin
FROM mysql.user
WHERE user = 'root';

CREATE USER 'businessuser'@'localhost' IDENTIFIED BY 'business123';

GRANT ALL PRIVILEGES
ON business_opportunity_finder.*
TO 'businessuser'@'localhost';

FLUSH PRIVILEGES;

SELECT * FROM business_analysis;
SELECT * FROM your_table_name;
SHOW TABLES;
SELECT * FROM ai_results;
SELECT * FROM businesses;
SELECT * FROM opportunities;

DESCRIBE businesses;


ALTER TABLE businesses
ADD COLUMN investment INT NOT NULL DEFAULT 0,
ADD COLUMN revenue_multiplier DECIMAL(4,2) NOT NULL DEFAULT 1.00,
ADD COLUMN expense_ratio DECIMAL(4,2) NOT NULL DEFAULT 0.00,
ADD COLUMN demand ENUM('Low','Medium','High') NOT NULL DEFAULT 'Medium',
ADD COLUMN competition ENUM('Low','Medium','High') NOT NULL DEFAULT 'Medium',
ADD COLUMN risk ENUM('Low','Medium','High') NOT NULL DEFAULT 'Medium',
ADD COLUMN related_businesses TEXT;

INSERT INTO businesses
(name, category, description, investment, revenue_multiplier, expense_ratio, demand, competition, risk, related_businesses)
VALUES
(
'Tea Stall',
'Food & Beverage',
'Small tea and snacks business',
100000,
2.20,
0.65,
'High',
'Low',
'Low',
'Coffee Shop,Bakery'
);

INSERT INTO businesses
(name, category, description, investment, revenue_multiplier, expense_ratio, demand, competition, risk, related_businesses)
VALUES
(
'Coffee Shop',
'Food & Beverage',
'Cafe serving coffee and beverages',
800000,
1.80,
0.75,
'High',
'High',
'Medium',
'Tea Stall,Bakery'
);

INSERT INTO businesses
(name, category, description, investment, revenue_multiplier, expense_ratio, demand, competition, risk, related_businesses)
VALUES
(
'Bakery',
'Food & Beverage',
'Bakery and confectionery business',
600000,
2.00,
0.70,
'High',
'Medium',
'Medium',
'Tea Stall,Coffee Shop'
);

SELECT * FROM businesses;

USE business_opportunity_finder;

SHOW TABLES;

SELECT DATABASE();
SHOW TABLES;

SELECT * FROM businesses
USE business_opportunity_finder;

SHOW TABLES;

CREATE TABLE businesses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    investment INT,
    revenue_multiplier DECIMAL(5,2),
    expense_ratio DECIMAL(5,2),
    demand VARCHAR(20),
    competition VARCHAR(20),
    risk VARCHAR(20),
    related_businesses TEXT
);

SHOW TABLES;

INSERT INTO businesses
(name, investment, revenue_multiplier, expense_ratio, demand, competition, risk, related_businesses)
VALUES
('Tea Stall', 100000, 1.80, 0.60, 'High', 'Medium', 'Low', 'Coffee Shop,Bakery'),
('Coffee Shop', 500000, 2.20, 0.65, 'High', 'High', 'Medium', 'Tea Stall,Bakery'),
('Bakery', 700000, 2.50, 0.70, 'Medium', 'Medium', 'Medium', 'Tea Stall,Coffee Shop');

SELECT * FROM businesses;

SELECT * FROM opportunities;
DELETE FROM opportunities WHERE id <= 102;
TRUNCATE TABLE opportunities;